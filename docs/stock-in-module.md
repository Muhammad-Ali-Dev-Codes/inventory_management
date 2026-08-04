# Stock In Module (Goods Receiving)

## Architecture

Same 4-layer pattern as all previous modules:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

## What This Module Does

Records incoming inventory receipts (goods receiving). Creates an inventory transaction of type `STOCK_IN` and updates the product's current stock level.

## Form Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Transaction Date | date | Yes | Defaults to today |
| Received By | text | No | Person who received the goods |
| Supplier | select (FK) | Yes | From suppliers table |
| Product | searchable select (FK) | Yes | From products table, active only |
| Quantity Received | number (int, positive) | Yes | Must be >= 1 |
| Unit Cost | number (decimal) | Yes | Must be >= 0 |
| Reference Number | text | No | e.g. PO-12345 |
| Invoice Number | text | No | Optional |
| Notes | textarea | No | Max 500 chars |

## Key Business Rules

1. **Creates a `STOCK_IN` transaction** in `inventory_transactions` — immutable audit trail
2. **Updates inventory quantity**: `new_qty = current_qty + quantity_received`
3. **Same DB table** (`inventory_transactions`) as Stock Out — differentiated by `type` field
4. **Cross-module dependency**: Stock In depends on `features/inventory/` (reads/updates stock levels)
5. **Inventory record must exist** — service layer handles by calling inventory repo's update method

## Immutable Transactions

Stock In transactions are never edited or deleted. Corrections are done via:
- Stock Out (to reverse an incorrect Stock In)
- New Stock In (to add missing quantities)
- Inventory Adjustments (future phase)

## File Structure

```
features/stock-in/
├── components/
│   ├── StockInForm.tsx
│   ├── StockInTable.tsx
│   ├── StockInDetail.tsx
│   ├── StockInEmptyState.tsx
│   └── StockInFilters.tsx
├── hooks/
│   ├── useStockInList.ts
│   ├── useStockInCreate.ts
│   └── useStockInDetail.ts
├── services/
│   └── stock-in-service.ts
├── repositories/
│   └── stock-in-repo.ts
├── types/
│   └── index.ts
├── schemas/
│   └── index.ts
├── constants/
│   └── index.ts
├── __tests__/
│   └── schema.test.ts
└── index.ts

app/(app)/stock-in/
├── page.tsx
├── stock-in-list.tsx
├── new/
│   ├── page.tsx
│   └── stock-in-create.tsx
└── [id]/
    ├── page.tsx
    └── stock-in-detail.tsx
```

## DB Migration

Migration `010_add_stock_in_fields.sql` adds to `inventory_transactions`:
- `supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL`
- `unit_cost NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (unit_cost >= 0)`
- `invoice_number TEXT`
- `received_by TEXT`
- `transaction_date TIMESTAMPTZ NOT NULL DEFAULT now()`

Migration `012_preserve_transaction_history.sql` snapshots the product's `name`, `sku`, and `store_id` onto every transaction at insert time, makes `product_id` nullable, and switches its FK to `ON DELETE SET NULL`. Reads left-join `products` and fall back to the snapshot columns, so the audit trail survives a permanent product delete. RLS SELECT matches on the snapshotted `store_id` so deleted-product rows stay visible.

## Validation Rules (Zod)

| Rule | Enforcement |
|---|---|
| Quantity is positive integer | Zod `.int().positive()` |
| Unit cost non-negative | Zod `.min(0)` |
| Reference max 100 chars | Zod `.max(100)` |
| Invoice max 100 chars | Zod `.max(100)` |
| Notes max 500 chars | Zod `.max(500)` |
| Received by max 100 chars | Zod `.max(100)` |
| Empty strings sanitized to null | Service layer |

## 15 Schema Tests

Test file: `src/features/stock-in/__tests__/schema.test.ts`

1. Accepts minimum valid input
2. Accepts full input with all fields
3. Rejects missing product_id
4. Rejects missing supplier_id
5. Rejects zero quantity
6. Rejects negative quantity
7. Rejects non-integer quantity
8. Rejects negative unit_cost
9. Accepts zero unit_cost
10. Rejects empty product_id
11. Rejects empty supplier_id
12. Accepts omitted optionals
13. Accepts empty strings for optionals
14. Rejects reference over 100 chars
15. Rejects notes over 500 chars
16. Rejects invoice_number over 100 chars
