-- Migration 013: Search performance
-- - Enable pg_trgm for fast ILIKE '%term%' searches
-- - Index the searchable snapshot columns on inventory_transactions
-- - Index products name/sku (used by the inventory two-step search + product list)
-- - Simplify the transactions RLS SELECT policy to a plain indexed equality on
--   the denormalized store_id (all rows have store_id populated since 012)

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_transactions_product_name_trgm
  ON public.inventory_transactions USING gin (product_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_transactions_product_sku_trgm
  ON public.inventory_transactions USING gin (product_sku gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_transactions_reference_trgm
  ON public.inventory_transactions USING gin (reference gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_transactions_customer_name_trgm
  ON public.inventory_transactions USING gin (customer_name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_products_name_trgm
  ON public.products USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_sku_trgm
  ON public.products USING gin (sku gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_barcode_trgm
  ON public.products USING gin (barcode gin_trgm_ops);

-- RLS: every inventory_transactions row has store_id (backfilled in 012, set on
-- every insert). Replacing the OR-with-subquery policy with a plain equality
-- lets Postgres use idx_transactions_store_id instead of a per-row seq scan.
DROP POLICY IF EXISTS "transactions_select_own_store" ON public.inventory_transactions;
DROP POLICY IF EXISTS "select_transactions_own_store" ON public.inventory_transactions;
CREATE POLICY "transactions_select_own_store"
  ON public.inventory_transactions FOR SELECT
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));
