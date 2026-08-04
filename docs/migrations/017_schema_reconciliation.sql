-- Migration 017: Schema reconciliation (Phase 12.5 audit)
--
-- The migrations folder historically contained two incompatible lineages
-- (002-era vs 003-008-era) and several app-required columns/indexes lived
-- only as manual ALTERs. This migration is the authoritative reconciliation:
-- it is fully idempotent and converges ANY existing database (Lineage A or B,
-- or a live DB built from manual ALTERs) onto the schema the app actually
-- queries. Run AFTER 016.
--
-- It also ships the critical fixes from the Phase 12.5 audit:
--   1. record_stock_movement now COALESCEs unit_cost/selling_price to 0 so the
--      NOT NULL columns added in 010/011 never receive NULL (stock-in omitted
--      selling_price, stock-out omitted unit_cost).
--   2. Product deletion can no longer silently destroy current inventory.
--   3. RLS write-revocation on inventory/inventory_transactions now targets
--      BOTH policy-naming conventions (002-era and 003-008-era).
--   4. Supplier name uniqueness is enforced.
--   5. SECURITY DEFINER functions hardened to search_path = ''.

-- ============================================================================
-- 1) Missing columns (converges Lineage A/B and manual-ALTER DBs)
-- ============================================================================
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS purchase_price NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (purchase_price >= 0),
  ADD COLUMN IF NOT EXISTS selling_price  NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (selling_price >= 0),
  ADD COLUMN IF NOT EXISTS unit           TEXT,
  ADD COLUMN IF NOT EXISTS min_stock      INTEGER      NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS qr_code        TEXT,
  ADD COLUMN IF NOT EXISTS image_url      TEXT;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS display_order  INTEGER NOT NULL DEFAULT 0;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role           TEXT NOT NULL DEFAULT 'owner';

-- ============================================================================
-- 2) Missing constraints & indexes (all idempotent)
-- ============================================================================

-- selling_price >= purchase_price (enforced in app Zod too; DB is the backstop)
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_selling_ge_purchase;
ALTER TABLE public.products
  ADD CONSTRAINT products_selling_ge_purchase
  CHECK (selling_price >= purchase_price);

-- Barcode/QR optional but unique when provided (the scanner depends on this)
DROP INDEX IF EXISTS uq_products_barcode_partial;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_barcode_partial
  ON public.products(barcode) WHERE barcode IS NOT NULL;
DROP INDEX IF EXISTS uq_products_qr_code_partial;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_qr_code_partial
  ON public.products(qr_code) WHERE qr_code IS NOT NULL;

-- Supplier names unique per store (mirrors categories' uq_categories_store_id_name)
DROP INDEX IF EXISTS uq_suppliers_store_name;
CREATE UNIQUE INDEX IF NOT EXISTS uq_suppliers_store_name
  ON public.suppliers(store_id, LOWER(name));

-- ============================================================================
-- 3) Product-delete guard: a product with current stock cannot be hard-deleted.
--    (The app blocks it client-side; this is the DB backstop that closes the
--    TOCTOU between hasCurrentStock() and the DELETE, and defeats any direct
--    browser/SQL delete that would otherwise cascade inventory away.)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.prevent_deleting_stocked_product()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_qty integer;
BEGIN
  SELECT quantity INTO v_qty FROM public.inventory WHERE product_id = OLD.id;
  IF v_qty IS NOT NULL AND v_qty > 0 THEN
    RAISE EXCEPTION 'Cannot delete product % because it has % unit(s) in stock',
      OLD.name, v_qty;
  END IF;
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_deleting_stocked_product ON public.products;
CREATE TRIGGER trg_prevent_deleting_stocked_product
  BEFORE DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.prevent_deleting_stocked_product();

-- ============================================================================
-- 4) Reconcile the inventory.product_id FK: keep history via ON DELETE SET NULL
--    on transactions, but inventory is derived live from a product's stock —
--    it must never survive a deleted product. When the delete is legitimate
--    (quantity = 0), the trigger above passes and this FK is irrelevant; keep
--    CASCADE for that safe path, matching the app's delete contract.
--    (No change needed; documented here for clarity.)
-- ============================================================================

-- ============================================================================
-- 5) Atomic movement function: COALESCE the nullable price params so the
--    NOT NULL DEFAULT 0 columns from 010/011 never reject a movement.
-- ============================================================================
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

-- ============================================================================
-- 6) Harden SECURITY DEFINER functions: search_path = '' + qualified names.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.generate_transaction_reference(p_type text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_seq  text;
  v_next bigint;
BEGIN
  v_seq := CASE p_type
    WHEN 'STOCK_IN'  THEN 'public.seq_stock_in_reference'
    WHEN 'STOCK_OUT' THEN 'public.seq_stock_out_reference'
    WHEN 'ADJUSTMENT' THEN 'public.seq_adjustment_reference'
    WHEN 'TRANSFER'  THEN 'public.seq_transfer_reference'
    WHEN 'RETURN'    THEN 'public.seq_return_reference'
    WHEN 'DAMAGE'    THEN 'public.seq_damage_reference'
    ELSE 'public.seq_stock_in_reference'
  END;

  EXECUTE 'SELECT nextval($1)' INTO v_next USING v_seq;

  RETURN CASE p_type
    WHEN 'STOCK_IN'  THEN 'STKIN-'
    WHEN 'STOCK_OUT' THEN 'STKOUT-'
    WHEN 'ADJUSTMENT' THEN 'ADJ-'
    WHEN 'TRANSFER'  THEN 'TRF-'
    WHEN 'RETURN'    THEN 'RET-'
    WHEN 'DAMAGE'    THEN 'DMG-'
    ELSE 'STKIN-'
  END || lpad(v_next::text, 6, '0');
END;
$$;

REVOKE ALL ON FUNCTION public.generate_transaction_reference(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_transaction_reference(text) TO authenticated;

-- ============================================================================
-- 7) RLS write-revocation on inventory/inventory_transactions — target BOTH
--    policy-naming conventions so the revocation is effective on any lineage.
-- ============================================================================
DROP POLICY IF EXISTS "transactions_insert_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "insert_transactions_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "inventory_insert_own_store" ON public.inventory;
DROP POLICY IF EXISTS "inventory_update_own_store" ON public.inventory;
DROP POLICY IF EXISTS "insert_inventory_own_store" ON public.inventory;
DROP POLICY IF EXISTS "update_inventory_own_store" ON public.inventory;
DROP POLICY IF EXISTS "delete_inventory_own_store" ON public.inventory;
DROP POLICY IF EXISTS "inventory_delete_own_store" ON public.inventory;

-- ============================================================================
-- 8) Defensive cleanup of legacy lineage-B artifacts (no-ops on a Lineage-A DB)
-- ============================================================================
-- Drop the duplicate AFTER INSERT inventory trigger from lineage B (008) so
-- that product creation never double-inserts into inventory. The 002 trigger
-- (trg_auto_create_inventory, with ON CONFLICT DO NOTHING) is the keeper.
DROP TRIGGER IF EXISTS on_product_created ON public.products;

-- Drop the redundant updated_at function/trigger from lineage B (008).
DROP TRIGGER IF EXISTS set_updated_at ON public.products;
DROP TRIGGER IF EXISTS set_updated_at ON public.categories;
DROP TRIGGER IF EXISTS set_updated_at ON public.suppliers;
DROP FUNCTION IF EXISTS public.update_updated_at_column();
