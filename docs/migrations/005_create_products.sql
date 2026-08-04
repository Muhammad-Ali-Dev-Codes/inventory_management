-- Migration 005: Products
-- Depends on: 001 (stores), 003 (categories), 004 (suppliers)

DROP TABLE IF EXISTS public.products CASCADE;

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  sku TEXT NOT NULL CHECK (char_length(sku) > 0),
  name TEXT NOT NULL CHECK (char_length(name) > 0),
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  barcode TEXT,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
  discontinued BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(store_id, sku)
);

CREATE INDEX IF NOT EXISTS idx_products_store_id ON public.products(store_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_supplier_id ON public.products(supplier_id);
-- Partial index: only active products (most queries filter WHERE discontinued = false)
CREATE INDEX IF NOT EXISTS idx_products_active
  ON public.products(store_id, name)
  WHERE discontinued = false;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "products_select_own_store" ON public.products;
CREATE POLICY "products_select_own_store"
  ON public.products FOR SELECT
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "products_insert_own_store" ON public.products;
CREATE POLICY "products_insert_own_store"
  ON public.products FOR INSERT
  WITH CHECK (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "products_update_own_store" ON public.products;
CREATE POLICY "products_update_own_store"
  ON public.products FOR UPDATE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "products_delete_own_store" ON public.products;
CREATE POLICY "products_delete_own_store"
  ON public.products FOR DELETE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));
