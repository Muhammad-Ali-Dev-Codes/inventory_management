# Inventory Management Module

## Architecture

Same 4-layer pattern as all previous modules:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

## What This Module Does

Displays current stock levels for every product. Read-only — no forms that modify data.

## Key Business Rules

1. **Every product has exactly one inventory record** — auto-created by DB trigger on product insert
2. **Inventory status is computed**, not stored:
   - `in_stock`: quantity >= min_stock
   - `low_stock`: 0 < quantity < min_stock
   - `out_of_stock`: quantity = 0
   - `archived`: product status is "archived"
3. **Available Quantity = Current Quantity - Reserved Quantity** (reserved = 0 for now, future-ready)
4. **Inventory is updated only through Stock In/Out modules** (`features/stock-in/`) — never edited directly

## File Structure

```
features/inventory/
├── components/
│   ├── InventoryTable.tsx
│   ├── InventoryStatusBadge.tsx
│   └── InventoryEmptyState.tsx
├── hooks/
│   ├── useInventory.ts
│   └── useInventoryItem.ts
├── services/
│   └── inventory-service.ts
├── repositories/
│   └── inventory-repo.ts
├── types/
│   └── index.ts
├── schemas/
│   └── index.ts
├── constants/
│   └── index.ts
├── __tests__/
│   └── schema.test.ts
└── index.ts

app/(app)/inventory/
├── page.tsx
├── inventory-list.tsx
└── [id]/
    └── page.tsx
```

## Performance

- Single SELECT with JOINs — no N+1
- Filter object memoized with `useMemo`
- Search debounced with `useDeferredValue`
- 30s staleTime on all queries

## Status Filtering

Status/low_stock/out_of_stock filters are applied in the **service layer** after fetching from DB. The DB returns all matching rows, then the service filters by computed status. Acceptable for < 10K products. For larger datasets, a DB column would be needed.
