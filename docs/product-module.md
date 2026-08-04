# Product Management Module

## Architecture

Identical to Supplier/Category modules — 4-layer pattern:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

## Differences from Category Module

| Aspect | Category | Product |
|---|---|---|
| Table complexity | Single table | **JOINs categories + suppliers** |
| List query | Simple SELECT | **INNER JOIN on category_name, supplier_name** |
| Form fields | 4 fields | **12 fields** (name, sku, barcode, qr_code, category, supplier, purchase_price, selling_price, unit, min_stock, status, image_url) |
| Uniqueness | name unique per store | **sku**, **barcode** (optional), **qr_code** (optional) all unique per store |
| Sort options | display_order, name | **11 sortable fields** including sku, price, status |
| Search | name only | **name + sku** |
| Delete strategy | Block if products exist | **Archive preferred**; hard delete only if no inventory data |
| Price fields | None | **purchase_price + selling_price** with `selling_price >= purchase_price` validation |
| Page count | 5 pages (list, new, [id], [id]/edit) | **5 pages** (same pattern) |

## Key Business Rules

1. **SKU must be unique per store** — enforced by DB `UNIQUE(store_id, sku)`
2. **Barcode and QR code are optional but unique if provided** — enforced by partial unique indexes (`WHERE NOT NULL`)
3. **Selling price must be >= purchase price** — enforced by Zod `.refine()` (client) and DB CHECK constraint
4. **Archive over delete** — products with inventory data cannot be hard deleted; archive sets `status = 'archived'`
5. **Hard delete only possible if no inventory records exist** — service checks `hasInventoryData` before delete
6. **Default sort is name ASC** — consistent with Categories pattern
7. **Category and supplier are NOT NULL** — every product must belong to both
8. **min_stock per product** — per-product minimum stock threshold (not a global setting)
9. **Status field replaces discontinued** — values: `active`, `archived`

## File Structure

```
features/product/
├── components/
│   ├── ProductTable.tsx
│   ├── ProductForm.tsx
│   ├── ProductDetails.tsx
│   ├── ProductDeleteDialog.tsx
│   ├── ProductEmptyState.tsx
│   └── ProductStatusBadge.tsx
├── hooks/
│   ├── useProducts.ts
│   ├── useProduct.ts
│   ├── useCreateProduct.ts
│   ├── useUpdateProduct.ts
│   ├── useArchiveProduct.ts
│   └── useDeleteProduct.ts
├── services/
│   └── product-service.ts
├── repositories/
│   └── product-repo.ts
├── types/
│   └── index.ts
├── schemas/
│   └── index.ts
├── constants/
│   └── index.ts
├── __tests__/
│   └── schema.test.ts
└── index.ts

app/(app)/products/
├── page.tsx
├── product-list.tsx
├── new/
│   └── page.tsx
└── [id]/
    ├── page.tsx
    └── edit/
        └── page.tsx
```

## Performance Notes

- List query uses a single SELECT with INNER JOINs — no N+1
- Filter object memoized with `useMemo` to prevent unnecessary TanStack Query cache churn
- Search debounced via `useDeferredValue` — only queries after user pauses typing
- 30s staleTime on all queries — prevents redundant refetches
- Targeted cache invalidation — mutations invalidate only `lists()` and `details()`
- Loading state handled by parent (skeleton animation) — `ProductTable` receives `isLoading={false}` always

## Phase 7 Dependency

The Inventory Management module depends on products:
- Each inventory record has a `product_id` FK
- Inventory transactions reference a specific product
- Product `min_stock` feeds into low-stock alerts
