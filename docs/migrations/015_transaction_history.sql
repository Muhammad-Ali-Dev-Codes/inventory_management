-- Migration 015: Phase 12 — Transaction History & Activity Log
--
-- Enriches the immutable inventory_transactions journal so a unified history
-- module can answer what/when/why/how-much for every movement.
--
-- Adds:
--   1. inventory_before / inventory_after  — running balance per transaction
--   2. status + updated_at                 — Phase 12 fields (future-ready)
--   3. type enum extended             — future-ready types (ADJUSTMENT, TRANSFER, RETURN, DAMAGE)
--   4. category_id / category_name snapshots — top-level filter/search that
--      survives product deletion (PostgREST .or() cannot filter embedded joins)
--   5. reference sequences + generate_transaction_reference(type) function
--   6. indexes for pagination, filters, and category search
--
-- Historical rows keep NULL before/after (unknowable at this point) — only new
-- transactions record them. status defaults to 'completed' for all existing rows.

-- 1) before/after quantities
ALTER TABLE public.inventory_transactions
  ADD COLUMN IF NOT EXISTS inventory_before INT,
  ADD COLUMN IF NOT EXISTS inventory_after  INT;

-- 2) status + updated_at
ALTER TABLE public.inventory_transactions
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'completed',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

ALTER TABLE public.inventory_transactions
  DROP CONSTRAINT IF EXISTS inventory_transactions_status_check;
ALTER TABLE public.inventory_transactions
  ADD CONSTRAINT inventory_transactions_status_check
  CHECK (status IN ('completed', 'pending', 'cancelled', 'void'));

-- 3) extend the transaction_type enum (future-ready). The type column is an
--    enum, so new types are added as enum values (native) rather than a CHECK.
ALTER TYPE public.transaction_type ADD VALUE IF NOT EXISTS 'ADJUSTMENT';
ALTER TYPE public.transaction_type ADD VALUE IF NOT EXISTS 'TRANSFER';
ALTER TYPE public.transaction_type ADD VALUE IF NOT EXISTS 'RETURN';
ALTER TYPE public.transaction_type ADD VALUE IF NOT EXISTS 'DAMAGE';

-- 4) category snapshots
ALTER TABLE public.inventory_transactions
  ADD COLUMN IF NOT EXISTS category_id UUID,
  ADD COLUMN IF NOT EXISTS category_name TEXT;

-- Backfill snapshots for rows whose product still exists
UPDATE public.inventory_transactions t
SET category_id   = p.category_id,
    category_name = c.name
FROM public.products p
LEFT JOIN public.categories c ON c.id = p.category_id
WHERE t.product_id = p.id;

-- 5) reference sequences + generator (SECURITY DEFINER, atomic, client-proof)
CREATE SEQUENCE IF NOT EXISTS public.seq_stock_in_reference START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_stock_out_reference START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_adjustment_reference START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_transfer_reference START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_return_reference START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_damage_reference START 1;

CREATE OR REPLACE FUNCTION public.generate_transaction_reference(p_type TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_num    BIGINT;
  v_prefix TEXT;
  v_seq    TEXT;
BEGIN
  CASE p_type
    WHEN 'STOCK_IN'    THEN v_prefix := 'STKIN'; v_seq := 'seq_stock_in_reference';
    WHEN 'STOCK_OUT'   THEN v_prefix := 'STKOUT'; v_seq := 'seq_stock_out_reference';
    WHEN 'ADJUSTMENT'  THEN v_prefix := 'ADJ';    v_seq := 'seq_adjustment_reference';
    WHEN 'TRANSFER'    THEN v_prefix := 'TRF';    v_seq := 'seq_transfer_reference';
    WHEN 'RETURN'      THEN v_prefix := 'RET';    v_seq := 'seq_return_reference';
    WHEN 'DAMAGE'      THEN v_prefix := 'DAM';    v_seq := 'seq_damage_reference';
    ELSE RAISE EXCEPTION 'Unknown transaction type: %', p_type;
  END CASE;

  v_num := nextval(v_seq);
  RETURN v_prefix || '-' || lpad(v_num::TEXT, 6, '0');
END;
$$;

-- Callable by logged-in app users via supabase.rpc (SECURITY DEFINER runs as owner)
REVOKE ALL ON FUNCTION public.generate_transaction_reference(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_transaction_reference(TEXT) TO authenticated;

-- 6) indexes
CREATE INDEX IF NOT EXISTS idx_transactions_status
  ON public.inventory_transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_type
  ON public.inventory_transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_category_id
  ON public.inventory_transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_transactions_store_created_at
  ON public.inventory_transactions(store_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_category_name_trgm
  ON public.inventory_transactions USING gin (category_name gin_trgm_ops);
