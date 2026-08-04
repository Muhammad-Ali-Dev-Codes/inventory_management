-- Migration 002: Create business tables (categories, suppliers, products, inventory, transactions)

-- ============================================================================
-- ENUMS
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'category_status') THEN
    CREATE TYPE category_status AS ENUM ('active', 'archived');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
    CREATE TYPE transaction_type AS ENUM ('STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT');
  END IF;
END $$;

-- ============================================================================
-- 1. CATEGORIES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.categories (
  id          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id    UUID            NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name        TEXT            NOT NULL,
  description TEXT,
  status      category_status NOT NULL DEFAULT 'active',
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ     NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_store_id_name
  ON public.categories(store_id, LOWER(name));

CREATE INDEX IF NOT EXISTS idx_categories_store_id
  ON public.categories(store_id);

-- ============================================================================
-- 2. SUPPLIERS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.suppliers (
  id            UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id      UUID            NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name          TEXT            NOT NULL,
  contact_name  TEXT,
  email         TEXT,
  phone         TEXT,
  address       TEXT,
  status        category_status NOT NULL DEFAULT 'active',
  created_at    TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ     NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_suppliers_store_id
  ON public.suppliers(store_id);

-- ============================================================================
-- 3. PRODUCTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.products (
  id          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id    UUID            NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  category_id UUID            REFERENCES public.categories(id) ON DELETE SET NULL,
  supplier_id UUID            REFERENCES public.suppliers(id) ON DELETE SET NULL,
  sku         TEXT            NOT NULL,
  name        TEXT            NOT NULL,
  description TEXT,
  price       DECIMAL(10,2)   NOT NULL CHECK (price >= 0),
  barcode     TEXT,
  status      category_status NOT NULL DEFAULT 'active',
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ     NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_products_store_id_sku
  ON public.products(store_id, sku);

CREATE INDEX IF NOT EXISTS idx_products_store_id
  ON public.products(store_id);

CREATE INDEX IF NOT EXISTS idx_products_category_id
  ON public.products(category_id);

CREATE INDEX IF NOT EXISTS idx_products_supplier_id
  ON public.products(supplier_id);

CREATE INDEX IF NOT EXISTS idx_products_barcode
  ON public.products(barcode)
  WHERE barcode IS NOT NULL;

-- ============================================================================
-- 4. INVENTORY
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.inventory (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID        NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  quantity    INTEGER     NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inventory_product_id
  ON public.inventory(product_id);

-- ============================================================================
-- 5. INVENTORY TRANSACTIONS (Immutable Audit Trail)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.inventory_transactions (
  id          UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID              NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  type        transaction_type  NOT NULL,
  quantity    INTEGER           NOT NULL CHECK (quantity > 0),
  reference   TEXT,
  notes       TEXT,
  created_by  UUID              REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ       NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_product_id
  ON public.inventory_transactions(product_id);

CREATE INDEX IF NOT EXISTS idx_transactions_created_at
  ON public.inventory_transactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_type
  ON public.inventory_transactions(type);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;

-- Categories
DROP POLICY IF EXISTS "select_categories_own_store" ON public.categories;
CREATE POLICY "select_categories_own_store"
  ON public.categories FOR SELECT
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "insert_categories_own_store" ON public.categories;
CREATE POLICY "insert_categories_own_store"
  ON public.categories FOR INSERT
  WITH CHECK (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "update_categories_own_store" ON public.categories;
CREATE POLICY "update_categories_own_store"
  ON public.categories FOR UPDATE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "delete_categories_own_store" ON public.categories;
CREATE POLICY "delete_categories_own_store"
  ON public.categories FOR DELETE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

-- Suppliers
DROP POLICY IF EXISTS "select_suppliers_own_store" ON public.suppliers;
CREATE POLICY "select_suppliers_own_store"
  ON public.suppliers FOR SELECT
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "insert_suppliers_own_store" ON public.suppliers;
CREATE POLICY "insert_suppliers_own_store"
  ON public.suppliers FOR INSERT
  WITH CHECK (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "update_suppliers_own_store" ON public.suppliers;
CREATE POLICY "update_suppliers_own_store"
  ON public.suppliers FOR UPDATE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "delete_suppliers_own_store" ON public.suppliers;
CREATE POLICY "delete_suppliers_own_store"
  ON public.suppliers FOR DELETE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

-- Products
DROP POLICY IF EXISTS "select_products_own_store" ON public.products;
CREATE POLICY "select_products_own_store"
  ON public.products FOR SELECT
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "insert_products_own_store" ON public.products;
CREATE POLICY "insert_products_own_store"
  ON public.products FOR INSERT
  WITH CHECK (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "update_products_own_store" ON public.products;
CREATE POLICY "update_products_own_store"
  ON public.products FOR UPDATE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "delete_products_own_store" ON public.products;
CREATE POLICY "delete_products_own_store"
  ON public.products FOR DELETE
  USING (store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid()));

-- Inventory (no store_id — join through products)
DROP POLICY IF EXISTS "select_inventory_own_store" ON public.inventory;
CREATE POLICY "select_inventory_own_store"
  ON public.inventory FOR SELECT
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "insert_inventory_own_store" ON public.inventory;
CREATE POLICY "insert_inventory_own_store"
  ON public.inventory FOR INSERT
  WITH CHECK (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "update_inventory_own_store" ON public.inventory;
CREATE POLICY "update_inventory_own_store"
  ON public.inventory FOR UPDATE
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "delete_inventory_own_store" ON public.inventory;
CREATE POLICY "delete_inventory_own_store"
  ON public.inventory FOR DELETE
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

-- Inventory Transactions (same join pattern — no update/delete, immutable)
DROP POLICY IF EXISTS "select_transactions_own_store" ON public.inventory_transactions;
CREATE POLICY "select_transactions_own_store"
  ON public.inventory_transactions FOR SELECT
  USING (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

DROP POLICY IF EXISTS "insert_transactions_own_store" ON public.inventory_transactions;
CREATE POLICY "insert_transactions_own_store"
  ON public.inventory_transactions FOR INSERT
  WITH CHECK (product_id IN (
    SELECT id FROM public.products
    WHERE store_id = (SELECT store_id FROM public.profiles WHERE id = auth.uid())
  ));

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Auto-create inventory record when a product is created
CREATE OR REPLACE FUNCTION public.fn_auto_create_inventory()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.inventory (product_id, quantity)
  VALUES (NEW.id, 0)
  ON CONFLICT (product_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auto_create_inventory ON public.products;
CREATE TRIGGER trg_auto_create_inventory
  AFTER INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_auto_create_inventory();

-- Auto-update updated_at for mutable tables
CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_suppliers_updated_at ON public.suppliers;
CREATE TRIGGER trg_suppliers_updated_at
  BEFORE UPDATE ON public.suppliers
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_set_updated_at();

DROP TRIGGER IF EXISTS trg_inventory_updated_at ON public.inventory;
CREATE TRIGGER trg_inventory_updated_at
  BEFORE UPDATE ON public.inventory
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_set_updated_at();
