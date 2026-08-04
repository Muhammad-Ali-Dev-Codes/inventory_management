-- Migration 010: Add Stock In (Goods Receiving) fields to inventory_transactions

ALTER TABLE public.inventory_transactions
  ADD COLUMN IF NOT EXISTS supplier_id    UUID              REFERENCES public.suppliers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS unit_cost      NUMERIC(10,2)     NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
  ADD COLUMN IF NOT EXISTS invoice_number TEXT,
  ADD COLUMN IF NOT EXISTS received_by    TEXT,
  ADD COLUMN IF NOT EXISTS transaction_date TIMESTAMPTZ     NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_transactions_supplier_id
  ON public.inventory_transactions(supplier_id);

CREATE INDEX IF NOT EXISTS idx_transactions_transaction_date
  ON public.inventory_transactions(transaction_date DESC);
