-- Migration 004: Suppliers
-- Depends on: 001 (stores table must exist)

DROP TABLE IF EXISTS public.suppliers CASCADE;

CREATE TABLE public.suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) > 0),
  contact_name TEXT,
  email TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(store_id, name)
);

CREATE INDEX IF NOT EXISTS idx_suppliers_store_id ON public.suppliers(store_id);

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "suppliers_manage_own_store" ON public.suppliers;
CREATE POLICY "suppliers_manage_own_store"
  ON public.suppliers
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));
