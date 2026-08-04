# Stock Out Module (Sales & Inventory Deduction)

## Architecture

4-layer pattern:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

## What This Module Does

Records outgoing inventory transactions (sales). Creates a `STOCK_OUT` transaction and deducts the product's stock level. Enforces that inventory never goes negative and archived products cannot be sold.

## Form Fields

| Field | Type | Required | Notes |
|---|---|---|---|
| Product | select (FK) | Yes | Active products only |
| Quantity Sold | number (int, positive) | Yes | Must be >= 1 |
| Selling Price | number (decimal) | Yes | Must be >= 0 |
| Reference Number | text | No | e.g. SALE-001 |
| Customer Name | text | No | Max 200 chars |
| Notes | textarea | No | Max 500 chars |
| Sold By | text | No | Sales person name |

## Key Business Rules

1. **Creates a `STOCK_OUT` transaction** in `inventory_transactions` — immutable audit trail
2. **Deducts inventory**: `new_qty = current_qty - quantity_sold`
3. **Insufficient stock blocked**: If `current_qty < quantity_sold`, the service throws before any writes
4. **Archived products blocked**: Service checks product status before proceeding
5. **Same DB table** (`inventory_transactions`) as Stock In — differentiated by `type` field

## Audit Trail

Every transaction permanently records:
- Who performed it (created_by)
- When it occurred (created_at)
- Product, quantity, selling price
- Reference number, customer name, notes

Transactions are never edited or deleted. Since migration `012_preserve_transaction_history.sql`, each transaction also snapshots the product's `name`, `sku`, and `store_id`, `product_id` is nullable with `ON DELETE SET NULL`, and reads fall back to the snapshot columns — so a permanently deleted product's sales history is still visible (RLS SELECT matches on the snapshotted `store_id`).

## Validation (Zod)

| Rule | Enforcement |
|---|---|
| Quantity positive integer | `.int().positive()` |
| Selling price non-negative | `.min(0)` |
| Reference max 100 chars | `.max(100)` |
| Customer name max 200 chars | `.max(200)` |
| Notes max 500 chars | `.max(500)` |
| Sold by max 100 chars | `.max(100)` |

## Business Logic (Service Layer)

1. Sanitize inputs (empty strings → null)
2. Check product exists
3. Check product is not archived
4. Check sufficient stock
5. Get current user
6. Insert STOCK_OUT transaction
7. Deduct inventory quantity

## File Structure

```
features/stock-out/
├── components/
│   ├── StockOutForm.tsx
│   ├── StockOutTable.tsx
│   ├── StockOutDetail.tsx
│   ├── StockOutEmptyState.tsx
│   └── StockOutFilters.tsx
├── hooks/
│   ├── useStockOutList.ts
│   ├── useStockOutCreate.ts
│   └── useStockOutDetail.ts
├── services/
│   └── stock-out-service.ts
├── repositories/
│   └── stock-out-repo.ts
├── types/
│   └── index.ts
├── schemas/
│   └── index.ts
├── constants/
│   └── index.ts
├── __tests__/
│   └── schema.test.ts
└── index.ts

app/(app)/stock-out/
├── page.tsx
├── stock-out-list.tsx
├── new/
│   ├── page.tsx
│   └── stock-out-create.tsx
└── [id]/
    ├── page.tsx
    └── stock-out-detail.tsx
```
