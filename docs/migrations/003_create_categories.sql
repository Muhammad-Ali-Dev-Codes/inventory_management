-- Migration 003: Categories
-- Depends on: 001 (stores table must exist)

-- Idempotent: safe to re-run in dev
DROP TABLE IF EXISTS public.categories CASCADE;

CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) > 0),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(store_id, name)
);

CREATE INDEX IF NOT EXISTS idx_categories_store_id ON public.categories(store_id);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_manage_own_store" ON public.categories;
CREATE POLICY "categories_manage_own_store"
  ON public.categories
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));
