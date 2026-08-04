-- Migration 016: Phase A (55→70) — Atomic stock movements, DB-enforced invariants
--
-- Closes the critical integrity gaps:
--   1. record_stock_movement(product) — ONE Postgres transaction that locks the
--      product row, validates store membership / archived status / stock, inserts
--      the journal row with inventory_before/after computed in SQL, and applies
--      the inventory delta. No more two-step browser writes (TOCTOU/lost-update).
--   2. DB invariants on the journal: balance equation CHECK, inventory_after >= 0,
--      UNIQUE (store_id, reference).
--   3. RLS tightening: direct INSERT/UPDATE on inventory_transactions and
--      inventory is revoked from authenticated — all writes must go through the RPC.
--   4. Reference sequences backfilled so new references never collide with
--      existing STKIN-000001... / STKOUT-000001... rows.

-- 1) Backfill reference sequences from existing data (safe no-op when empty)
SELECT setval('public.seq_stock_in_reference',
  GREATEST((SELECT COALESCE(MAX((regexp_match(reference, '^STKIN-([0-9]+)$'))[1]::bigint), 0)
            FROM public.inventory_transactions WHERE reference ~ '^STKIN-[0-9]+$'), 0));
SELECT setval('public.seq_stock_out_reference',
  GREATEST((SELECT COALESCE(MAX((regexp_match(reference, '^STKOUT-([0-9]+)$'))[1]::bigint), 0)
            FROM public.inventory_transactions WHERE reference ~ '^STKOUT-[0-9]+$'), 0));

-- 2) De-duplicate any existing non-unique references (keeps oldest, suffixes the
--    rest) so the partial unique index below can be created safely.
UPDATE public.inventory_transactions t
SET reference = t.reference || '-dup-' || substr(t.id::text, 1, 8)
WHERE t.reference IS NOT NULL
  AND t.id IN (
    SELECT id FROM (
      SELECT id,
             row_number() OVER (
               PARTITION BY store_id, reference ORDER BY created_at
             ) AS rn
      FROM public.inventory_transactions
      WHERE reference IS NOT NULL
    ) x WHERE x.rn > 1
  );

CREATE UNIQUE INDEX IF NOT EXISTS uq_transactions_store_reference
  ON public.inventory_transactions(store_id, reference)
  WHERE reference IS NOT NULL;

-- 3) Journal integrity invariants.
--    NOT VALID so historical/orphaned rows (NULL before/after) don't block the
--    migration; both are enforced on every new write going forward.
ALTER TABLE public.inventory_transactions
  DROP CONSTRAINT IF EXISTS inventory_transactions_balance_check;
ALTER TABLE public.inventory_transactions
  ADD CONSTRAINT inventory_transactions_balance_check
  CHECK (inventory_before IS NULL
         OR inventory_after = inventory_before
            + CASE WHEN type IN ('STOCK_OUT', 'DAMAGE')
                   THEN -quantity ELSE quantity END)
  NOT VALID;

ALTER TABLE public.inventory_transactions
  DROP CONSTRAINT IF EXISTS inventory_transactions_after_nonneg;
ALTER TABLE public.inventory_transactions
  ADD CONSTRAINT inventory_transactions_after_nonneg
  CHECK (inventory_after IS NULL OR inventory_after >= 0)
  NOT VALID;

-- 4) The atomic movement function.
--
-- Serialization strategy: every movement locks the PRODUCT row first
-- (SELECT ... FOR UPDATE). Since stock-in and stock-out both take that lock,
-- all movements for one product serialize on it — no two transactions can
-- observe the same before-quantity, and the journal always agrees with
-- inventory. RLS is bypassed (SECURITY DEFINER), so store membership,
-- archived status, and stock availability are enforced INSIDE the function —
-- the browser can no longer forge the audit trail.
CREATE OR REPLACE FUNCTION public.record_stock_movement(
  p_store_id            uuid,
  p_product_id          uuid,
  p_type                public.transaction_type,
  p_quantity            integer,
  p_unit_cost           numeric(10,2) DEFAULT NULL,
  p_supplier_id         uuid DEFAULT NULL,
  p_invoice_number      text DEFAULT NULL,
  p_received_by         text DEFAULT NULL,
  p_transaction_date    timestamptz DEFAULT now(),
  p_reference           text DEFAULT NULL,
  p_notes               text DEFAULT NULL,
  p_customer_name       text DEFAULT NULL,
  p_selling_price       numeric(10,2) DEFAULT NULL,
  p_sold_by             text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_product       public.products%ROWTYPE;
  v_inventory_id  uuid;
  v_before        integer;
  v_after         integer;
  v_reference     text;
  v_txn           jsonb;
  v_category_name text;
BEGIN
  -- Authorization: caller must belong to the target store
  IF p_store_id IS DISTINCT FROM (
    SELECT store_id FROM public.profiles WHERE id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'You do not have access to this store';
  END IF;

  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'Quantity must be greater than zero';
  END IF;

  -- Lock the product row; validates existence + store ownership + status
  SELECT * INTO v_product
  FROM public.products
  WHERE id = p_product_id AND store_id = p_store_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found';
  END IF;

  IF v_product.status = 'archived' THEN
    RAISE EXCEPTION 'Cannot record stock movement for an archived product';
  END IF;

  -- Lock the inventory row (created by the product trigger; may be missing on
  -- legacy rows, in which case we treat stock as 0 and create it).
  SELECT id, quantity INTO v_inventory_id, v_before
  FROM public.inventory
  WHERE product_id = p_product_id
  FOR UPDATE;

  IF NOT FOUND THEN
    v_before := 0;
  END IF;

  -- Business rule: sales/decreases may not drive stock below zero
  IF p_type IN ('STOCK_OUT', 'DAMAGE') AND v_before < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock. Available: %, requested: %',
      v_before, p_quantity;
  END IF;

  IF p_type IN ('STOCK_OUT', 'DAMAGE') THEN
    v_after := v_before - p_quantity;
  ELSE
    v_after := v_before + p_quantity;
  END IF;

  -- Reference: fill only blank references (owner-typed refs are kept)
  IF p_reference IS NULL OR trim(p_reference) = '' THEN
    v_reference := public.generate_transaction_reference(p_type::text);
  ELSE
    v_reference := trim(p_reference);
  END IF;

  SELECT name INTO v_category_name FROM public.categories
  WHERE id = v_product.category_id;

  -- Insert the immutable journal row
  INSERT INTO public.inventory_transactions (
    product_id, store_id, type, quantity,
    unit_cost, supplier_id, invoice_number, received_by, transaction_date,
    reference, notes, customer_name, selling_price, sold_by, created_by,
    product_name, product_sku, category_id, category_name,
    inventory_before, inventory_after, status
  ) VALUES (
    p_product_id, p_store_id, p_type, p_quantity,
    COALESCE(p_unit_cost, 0), p_supplier_id, p_invoice_number, p_received_by,
    COALESCE(p_transaction_date, now()),
    v_reference, p_notes, p_customer_name, COALESCE(p_selling_price, 0), p_sold_by,
    auth.uid(),
    v_product.name, v_product.sku, v_product.category_id, v_category_name,
    v_before, v_after, 'completed'
  )
  RETURNING to_jsonb(public.inventory_transactions.*) INTO v_txn;

  -- Apply the delta atomically (insert when the legacy row is missing)
  IF v_inventory_id IS NULL THEN
    INSERT INTO public.inventory (product_id, quantity, updated_at)
    VALUES (p_product_id, v_after, now())
    ON CONFLICT (product_id) DO UPDATE
      SET quantity = EXCLUDED.quantity, updated_at = now();
  ELSE
    UPDATE public.inventory
    SET quantity = v_after, updated_at = now()
    WHERE id = v_inventory_id;
  END IF;

  RETURN jsonb_build_object('transaction', v_txn, 'quantity', v_after);
END;
$$;

REVOKE ALL ON FUNCTION public.record_stock_movement(uuid, uuid, transaction_type, integer, numeric, uuid, text, text, timestamptz, text, text, text, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_stock_movement(uuid, uuid, transaction_type, integer, numeric, uuid, text, text, timestamptz, text, text, text, numeric, text) TO authenticated;

-- 5) Tighten RLS: authenticated users can no longer write inventory or the
--    journal directly — every movement goes through record_stock_movement.
--    (Deploy the updated stock-in/stock-out code in the SAME release.)
--    Drop BOTH policy-naming conventions (002-era vs 003-008-era) so the
--    revocation is effective regardless of which lineage the live DB used.
DROP POLICY IF EXISTS "transactions_insert_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "insert_transactions_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "inventory_insert_own_store" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_own_store" ON public.inventory;
DROP POLICY IF EXISTS "insert_inventory_own_store" ON public.inventory;
DROP POLICY IF EXISTS "update_inventory_own_store" ON public.inventory;
DROP POLICY IF EXISTS "delete_inventory_own_store" ON public.inventory;
DROP POLICY IF EXISTS "inventory_delete_own_store" ON public.inventory;
