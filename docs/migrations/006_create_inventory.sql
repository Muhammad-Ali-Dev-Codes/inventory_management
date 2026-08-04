-- Migration 006: Inventory
-- Depends on: 005 (products table must exist)

DROP TABLE IF EXISTS public.inventory CASCADE;

CREATE TABLE public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON public.inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_low_stock ON public.inventory(quantity)
  WHERE quantity <= 5;

ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "inventory_select_own_store" ON public.inventory;
CREATE POLICY "inventory_select_own_store"
  ON public.inventory FOR SELECT
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "inventory_insert_own_store" ON public.inventory;
CREATE POLICY "inventory_insert_own_store"
  ON public.inventory FOR INSERT
  WITH CHECK (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "inventory_update_own_store" ON public.inventory;
CREATE POLICY "inventory_update_own_store"
  ON public.inventory FOR UPDATE
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));
