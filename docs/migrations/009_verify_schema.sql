-- Migration 009: Schema Verification
-- Run this AFTER migrations 003-008 to verify everything is correct

-- 1. Verify all tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('categories', 'suppliers', 'products', 'inventory', 'inventory_transactions')
ORDER BY table_name;

-- 2. Verify all columns (categories)
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'categories'
ORDER BY ordinal_position;

-- 3. Verify all columns (products)
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'products'
ORDER BY ordinal_position;

-- 4. Verify all columns (inventory)
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'inventory'
ORDER BY ordinal_position;

-- 5. Verify all columns (inventory_transactions)
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'inventory_transactions'
ORDER BY ordinal_position;

-- 6. Verify foreign keys
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name,
  tc.constraint_type
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name = ccu.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.table_name IN ('categories', 'suppliers', 'products', 'inventory', 'inventory_transactions')
ORDER BY tc.table_name, tc.constraint_type;

-- 7. Verify indexes
SELECT tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('categories', 'suppliers', 'products', 'inventory', 'inventory_transactions')
ORDER BY tablename, indexname;

-- 8. Verify RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('categories', 'suppliers', 'products', 'inventory', 'inventory_transactions')
ORDER BY tablename;

-- 9. Verify triggers
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- 10. Verify CHECK constraints
SELECT
  conrelid::regclass AS table_name,
  contype,
  pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE contype = 'c'
  AND conrelid IN (
    'public.categories'::regclass,
    'public.suppliers'::regclass,
    'public.products'::regclass,
    'public.inventory'::regclass,
    'public.inventory_transactions'::regclass
  )
ORDER BY table_name;

-- 11. Test data integrity (run AFTER inserting test data)
-- INSERT INTO categories (store_id, name) VALUES ('<store-uuid>', 'Test Category');
-- INSERT INTO products (store_id, sku, name, price, category_id) VALUES ('<store-uuid>', 'TEST001', 'Test Product', 10.00, '<category-uuid>');
-- SELECT * FROM inventory WHERE product_id = '<product-uuid>';  -- Should show quantity = 0 (auto-created)
