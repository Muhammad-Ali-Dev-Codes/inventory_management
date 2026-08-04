-- Migration 012: Preserve transaction history when a product is deleted
-- Snapshot product name/sku/store_id into inventory_transactions so the
-- stock-in and stock-out audit trail survives product deletion.
--
-- Why store_id: the RLS SELECT policy filters transactions through
--   product_id IN (SELECT id FROM products WHERE store_id = <own>)
-- After a product is deleted product_id becomes NULL and those rows would
-- become invisible. Snapshotting store_id lets the policy match deleted rows.

ALTER TABLE public.inventory_transactions
  ADD COLUMN IF NOT EXISTS product_name TEXT,
  ADD COLUMN IF NOT EXISTS product_sku TEXT,
  ADD COLUMN IF NOT EXISTS store_id UUID;

-- Backfill existing rows with the current product values
UPDATE public.inventory_transactions t
SET product_name = p.name,
    product_sku = p.sku,
    store_id = p.store_id
FROM public.products p
WHERE t.product_id = p.id;

-- Allow product_id to be NULL (product may be deleted later)
ALTER TABLE public.inventory_transactions
  ALTER COLUMN product_id DROP NOT NULL;

-- Replace the FK so deleting a product nulls product_id instead of cascading
DO $$
DECLARE fk_name TEXT;
BEGIN
  SELECT conname INTO fk_name
  FROM pg_constraint
  WHERE conrelid = 'public.inventory_transactions'::regclass
    AND contype = 'f'
    AND confrelid = 'public.products'::regclass
  LIMIT 1;

  IF fk_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.inventory_transactions DROP CONSTRAINT %I', fk_name);
  END IF;
END $$;

ALTER TABLE public.inventory_transactions
  ADD CONSTRAINT inventory_transactions_product_id_fkey
  FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_transactions_product_name
  ON public.inventory_transactions(product_name);
CREATE INDEX IF NOT EXISTS idx_transactions_store_id
  ON public.inventory_transactions(store_id);

-- RLS: SELECT must include rows whose product was deleted. Match on the
-- denormalized store_id (covers NULL product_id) OR the product's store.
DROP POLICY IF EXISTS "transactions_select_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "select_transactions_own_store" ON public.inventory_transactions;
CREATE POLICY "transactions_select_own_store"
  ON public.inventory_transactions FOR SELECT
  USING (
    store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
    OR product_id IN (
      SELECT id FROM public.products
      WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
    )
  );

-- RLS: INSERT only within the caller's store (snapshot store_id is set by the app)
DROP POLICY IF EXISTS "transactions_insert_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "insert_transactions_own_store" ON public.inventory_transactions;
CREATE POLICY "transactions_insert_own_store"
  ON public.inventory_transactions FOR INSERT
  WITH CHECK (
    store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
    AND product_id IN (
      SELECT id FROM public.products
      WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
    )
  );
