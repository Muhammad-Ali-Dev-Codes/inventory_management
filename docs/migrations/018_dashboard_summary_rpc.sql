-- Migration 018: Phase 12.5 — Dashboard summary RPC
--
-- Moves the dashboard's heavy aggregation into Postgres so the client stops
-- shipping the full inventory join and every transaction row in the range.
-- The client still builds the time-bucketed chart series from the returned
-- range transactions (pure O(n) math), but all counts, value summaries,
-- low/out-of-stock classification, and donut grouping happen in SQL.
--
-- Idempotent (CREATE OR REPLACE). The app keeps the pre-RPC query path as a
-- fallback: if this function is not yet applied, supabase-js returns a
-- PGRST202 (function not found) and the dashboard falls back to the original
-- 12 parallel queries. Once this migration is applied, the RPC is used.
--
-- SECURITY: security invoker + search_path '' — the function body runs under
-- the caller's privileges, so RLS still scopes every query to the caller's
-- store; the explicit store_id predicates are defense-in-depth. No privilege
-- escalation.

CREATE OR REPLACE FUNCTION public.get_dashboard_summary(
  p_store_id UUID,
  p_status TEXT DEFAULT 'all',
  p_category_id UUID DEFAULT NULL,
  p_supplier_id UUID DEFAULT NULL,
  p_product_id UUID DEFAULT NULL,
  p_search TEXT DEFAULT NULL,
  p_from TIMESTAMPTZ DEFAULT NULL,
  p_to TIMESTAMPTZ DEFAULT NULL,
  p_today_from TIMESTAMPTZ DEFAULT NULL,
  p_today_to TIMESTAMPTZ DEFAULT NULL,
  p_recent_limit INT DEFAULT 5
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_status_filter TEXT := NULLIF(p_status, 'all');
  v_product_count BIGINT;
  v_category_count BIGINT;
  v_supplier_count BIGINT;
  v_today JSONB;
  v_inventory JSONB;
  v_range_txns JSONB;
  v_categories JSONB;
  v_suppliers JSONB;
  v_status JSONB;
  v_recent JSONB;
BEGIN
  SELECT count(*) INTO v_product_count
  FROM public.products p
  WHERE p.store_id = p_store_id
    AND (v_status_filter IS NULL OR p.status = v_status_filter)
    AND (p_category_id IS NULL OR p.category_id = p_category_id)
    AND (p_supplier_id IS NULL OR p.supplier_id = p_supplier_id)
    AND (p_search IS NULL OR p.name ILIKE '%' || p_search || '%' OR p.sku ILIKE '%' || p_search || '%');

  SELECT count(*) INTO v_category_count
  FROM public.categories c
  WHERE c.store_id = p_store_id AND c.status = 'active';

  SELECT count(*) INTO v_supplier_count
  FROM public.suppliers s
  WHERE s.store_id = p_store_id AND s.status = 'active';

  SELECT jsonb_build_object(
    'stock_in',  COALESCE(sum(quantity) FILTER (WHERE type = 'STOCK_IN'), 0),
    'stock_out', COALESCE(sum(quantity) FILTER (WHERE type = 'STOCK_OUT'), 0)
  )
  INTO v_today
  FROM public.inventory_transactions t
  WHERE t.store_id = p_store_id
    AND (p_today_from IS NULL OR t.created_at >= p_today_from)
    AND (p_today_to IS NULL OR t.created_at <= p_today_to);

  WITH inv AS (
    SELECT
      i.quantity,
      p.id AS product_id, p.name, p.sku, p.min_stock, p.unit, p.status,
      p.purchase_price, p.selling_price,
      c.name AS category_name,
      s.name AS supplier_name
    FROM public.inventory i
    JOIN public.products p ON p.id = i.product_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    LEFT JOIN public.suppliers s ON s.id = p.supplier_id
    WHERE p.store_id = p_store_id
      AND (v_status_filter IS NULL OR p.status = v_status_filter)
      AND (p_category_id IS NULL OR p.category_id = p_category_id)
      AND (p_supplier_id IS NULL OR p.supplier_id = p_supplier_id)
      AND (p_product_id IS NULL OR i.product_id = p_product_id)
      AND (
        p_search IS NULL
        OR p.name ILIKE '%' || p_search || '%'
        OR p.sku ILIKE '%' || p_search || '%'
      )
  ),
  summary AS (
    SELECT
      COALESCE(sum(quantity), 0) AS total_quantity,
      COALESCE(sum(quantity * COALESCE(purchase_price, 0)), 0) AS total_purchase_value,
      COALESCE(sum(quantity * COALESCE(selling_price, 0)), 0) AS total_selling_value
    FROM inv
  )
  SELECT jsonb_build_object(
    'total_quantity',         s.total_quantity,
    'total_purchase_value',   s.total_purchase_value,
    'total_selling_value',    s.total_selling_value,
    'profit_potential',       s.total_selling_value - s.total_purchase_value,
    'low_stock', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'product_id', product_id, 'name', name, 'sku', sku,
        'quantity', quantity, 'min_stock', min_stock, 'unit', unit
      ) ORDER BY quantity)
      FROM inv
      WHERE status = 'active' AND quantity > 0 AND quantity <= min_stock
    ), '[]'::JSONB),
    'out_of_stock', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'product_id', product_id, 'name', name, 'sku', sku,
        'quantity', quantity, 'min_stock', min_stock, 'unit', unit
      ) ORDER BY name)
      FROM inv
      WHERE status = 'active' AND quantity <= 0
    ), '[]'::JSONB)
  ) INTO v_inventory
  FROM summary s;

  WITH inv AS (
    SELECT
      i.quantity,
      c.name AS category_name,
      s.name AS supplier_name
    FROM public.inventory i
    JOIN public.products p ON p.id = i.product_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    LEFT JOIN public.suppliers s ON s.id = p.supplier_id
    WHERE p.store_id = p_store_id
      AND (v_status_filter IS NULL OR p.status = v_status_filter)
      AND (p_category_id IS NULL OR p.category_id = p_category_id)
      AND (p_supplier_id IS NULL OR p.supplier_id = p_supplier_id)
      AND (p_product_id IS NULL OR i.product_id = p_product_id)
      AND (
        p_search IS NULL
        OR p.name ILIKE '%' || p_search || '%'
        OR p.sku ILIKE '%' || p_search || '%'
      )
  )
  SELECT COALESCE((
    SELECT jsonb_agg(jsonb_build_object('label', label, 'value', value) ORDER BY value DESC)
    FROM (
      SELECT COALESCE(category_name, 'Uncategorized') AS label, sum(quantity) AS value
      FROM inv GROUP BY category_name
    ) d
  ), '[]'::JSONB)
  INTO v_categories
  FROM (SELECT 1) t;

  WITH inv AS (
    SELECT
      i.quantity,
      c.name AS category_name,
      s.name AS supplier_name
    FROM public.inventory i
    JOIN public.products p ON p.id = i.product_id
    LEFT JOIN public.categories c ON c.id = p.category_id
    LEFT JOIN public.suppliers s ON s.id = p.supplier_id
    WHERE p.store_id = p_store_id
      AND (v_status_filter IS NULL OR p.status = v_status_filter)
      AND (p_category_id IS NULL OR p.category_id = p_category_id)
      AND (p_supplier_id IS NULL OR p.supplier_id = p_supplier_id)
      AND (p_product_id IS NULL OR i.product_id = p_product_id)
      AND (
        p_search IS NULL
        OR p.name ILIKE '%' || p_search || '%'
        OR p.sku ILIKE '%' || p_search || '%'
      )
  )
  SELECT COALESCE((
    SELECT jsonb_agg(jsonb_build_object('label', label, 'value', value) ORDER BY value DESC)
    FROM (
      SELECT COALESCE(supplier_name, 'Uncategorized') AS label, sum(quantity) AS value
      FROM inv GROUP BY supplier_name
    ) d
  ), '[]'::JSONB)
  INTO v_suppliers
  FROM (SELECT 1) t;

  SELECT COALESCE((
    SELECT jsonb_agg(jsonb_build_object('label', status, 'value', cnt) ORDER BY cnt DESC)
    FROM (
      SELECT status, count(*) AS cnt
      FROM public.products
      WHERE store_id = p_store_id
      GROUP BY status
    ) st
  ), '[]'::JSONB)
  INTO v_status
  FROM (SELECT 1) t;

  SELECT COALESCE((
    SELECT jsonb_agg(jsonb_build_object('type', type, 'quantity', quantity, 'created_at', created_at))
    FROM (
      SELECT t.type, t.quantity, t.created_at
      FROM public.inventory_transactions t
      LEFT JOIN public.products p ON p.id = t.product_id
      WHERE t.store_id = p_store_id
        AND (p_from IS NULL OR t.created_at >= p_from)
        AND (p_to IS NULL OR t.created_at <= p_to)
        AND (p_product_id IS NULL OR t.product_id = p_product_id)
        AND (p_category_id IS NULL OR p.category_id = p_category_id)
        AND (p_supplier_id IS NULL OR p.supplier_id = p_supplier_id)
        AND (
          p_search IS NULL
          OR t.product_name ILIKE '%' || p_search || '%'
          OR t.product_sku ILIKE '%' || p_search || '%'
        )
    ) tx
  ), '[]'::JSONB)
  INTO v_range_txns
  FROM (SELECT 1) t;

  SELECT jsonb_build_object(
    'stock_in', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', id, 'product_name', product_name, 'product_sku', product_sku,
        'quantity', quantity, 'unit_cost', unit_cost, 'reference', reference, 'created_at', created_at
      ))
      FROM (
        SELECT id, product_name, product_sku, quantity, unit_cost, reference, created_at
        FROM public.inventory_transactions
        WHERE store_id = p_store_id AND type = 'STOCK_IN'
        ORDER BY created_at DESC
        LIMIT p_recent_limit
      ) si
    ), '[]'::JSONB),
    'stock_out', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', id, 'product_name', product_name, 'product_sku', product_sku,
        'quantity', quantity, 'selling_price', selling_price, 'customer_name', customer_name, 'created_at', created_at
      ))
      FROM (
        SELECT id, product_name, product_sku, quantity, selling_price, customer_name, created_at
        FROM public.inventory_transactions
        WHERE store_id = p_store_id AND type = 'STOCK_OUT'
        ORDER BY created_at DESC
        LIMIT p_recent_limit
      ) so
    ), '[]'::JSONB),
    'products', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id', id, 'name', name, 'created_at', created_at))
      FROM (
        SELECT id, name, created_at FROM public.products
        WHERE store_id = p_store_id ORDER BY created_at DESC LIMIT p_recent_limit
      ) rp
    ), '[]'::JSONB),
    'suppliers', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id', id, 'name', name, 'created_at', created_at))
      FROM (
        SELECT id, name, created_at FROM public.suppliers
        WHERE store_id = p_store_id ORDER BY created_at DESC LIMIT p_recent_limit
      ) rs
    ), '[]'::JSONB),
    'categories', COALESCE((
      SELECT jsonb_agg(jsonb_build_object('id', id, 'name', name, 'created_at', created_at))
      FROM (
        SELECT id, name, created_at FROM public.categories
        WHERE store_id = p_store_id ORDER BY created_at DESC LIMIT p_recent_limit
      ) rc
    ), '[]'::JSONB)
  ) INTO v_recent
  FROM (SELECT 1) t;

  RETURN jsonb_build_object(
    'product_count',     v_product_count,
    'category_count',    v_category_count,
    'supplier_count',    v_supplier_count,
    'today',             v_today,
    'inventory_summary', v_inventory,
    'range_txns',        v_range_txns,
    'categories',        v_categories,
    'suppliers',         v_suppliers,
    'status',            v_status,
    'recent',            v_recent
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_dashboard_summary(UUID, TEXT, UUID, UUID, UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_dashboard_summary(UUID, TEXT, UUID, UUID, UUID, TEXT, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, TIMESTAMPTZ, INT) TO authenticated;
