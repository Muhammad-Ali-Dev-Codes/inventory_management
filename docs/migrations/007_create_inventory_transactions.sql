-- Migration 007: Inventory Transactions (Immutable Audit Trail)
-- Depends on: 005 (products), 001 (profiles for created_by FK)

DROP TABLE IF EXISTS public.inventory_transactions CASCADE;

CREATE TABLE public.inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  type TEXT NOT NULL CHECK (type IN ('STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  reference TEXT,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_product_id ON public.inventory_transactions(product_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.inventory_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.inventory_transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_product_created
  ON public.inventory_transactions(product_id, created_at DESC);

ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "transactions_select_own_store" ON public.inventory_transactions;
CREATE POLICY "transactions_select_own_store"
  ON public.inventory_transactions FOR SELECT
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "transactions_insert_own_store" ON public.inventory_transactions;
CREATE POLICY "transactions_insert_own_store"
  ON public.inventory_transactions FOR INSERT
  WITH CHECK (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

-- NOTE: No UPDATE or DELETE policies. Transactions are immutable.
-- Correction transactions are INSERT-only (new ADJUSTMENT entry).
