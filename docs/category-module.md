# Category Management Module

## Architecture

Identical to Supplier module — 4-layer pattern:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

## Differences from Supplier Module

| Aspect | Supplier | Category |
|---|---|---|
| Delete behavior | Allow with warning toast | **Block if products exist** |
| List query | Simple SELECT | **LEFT JOIN for product_count** |
| Form fields | 5 fields | 4 fields (name, description, status, display_order) |
| Sort order | `created_at DESC` | **`display_order ASC, name ASC`** |
| Product count | Not in list | **Shown as table column** |
| Edit UI | Detail page + edit form | Detail page + edit form (same pattern) |

## Key Business Rules

1. **Category names must be unique per store** — enforced by DB `UNIQUE(store_id, LOWER(name))`
2. **Delete blocked if products exist** — service checks `countProducts` before delete
3. **Archived categories hidden from product assignment** — filter `status = 'active'` in product form
4. **Sorted by display_order, then name** — predictable consistent ordering
5. **Product count shown in list** — via `LEFT JOIN` in repository

## File Structure

```
features/categories/
├── components/
│   ├── CategoryTable.tsx
│   ├── CategoryForm.tsx
│   ├── CategoryDeleteDialog.tsx
│   ├── CategoryEmptyState.tsx
│   └── CategoryStatusBadge.tsx
├── hooks/
│   ├── useCategories.ts
│   ├── useCategory.ts
│   ├── useCreateCategory.ts
│   ├── useUpdateCategory.ts
│   └── useDeleteCategory.ts
├── services/
│   └── category-service.ts
├── repositories/
│   └── category-repo.ts
├── types/
│   └── index.ts
├── schemas/
│   └── index.ts
├── constants/
│   └── index.ts
└── __tests__/
    └── validation.test.ts

app/(app)/categories/
├── page.tsx
├── new/
│   └── page.tsx
└── [id]/
    └── page.tsx
```

## Phase 6 Dependency

The Product Management module depends on categories:
- Each product has a `category_id` FK
- Product creation form needs a dropdown of active categories
- Product list can filter by category
