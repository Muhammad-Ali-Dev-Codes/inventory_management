-- Migration 011: Add Stock Out (Sales) fields to inventory_transactions

ALTER TABLE public.inventory_transactions
  ADD COLUMN IF NOT EXISTS selling_price  NUMERIC(10,2)     NOT NULL DEFAULT 0 CHECK (selling_price >= 0),
  ADD COLUMN IF NOT EXISTS customer_name  TEXT,
  ADD COLUMN IF NOT EXISTS sold_by        TEXT;

CREATE INDEX IF NOT EXISTS idx_transactions_customer_name
  ON public.inventory_transactions(customer_name);
