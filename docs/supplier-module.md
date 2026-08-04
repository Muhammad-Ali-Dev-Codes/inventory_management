# Supplier Management Module

## Architecture

```
Pages (app/(app)/suppliers/)
  → Components (features/suppliers/components/)
    → Hooks (features/suppliers/hooks/) [TanStack Query]
      → Services (features/suppliers/services/) [Business logic]
        → Repository (features/suppliers/repositories/) [Supabase queries]
          → PostgreSQL (via RLS)
```

## Folder Structure

```
features/suppliers/
├── components/          # Presentation-only React components
│   ├── SupplierTable.tsx
│   ├── SupplierForm.tsx
│   ├── SupplierDeleteDialog.tsx
│   ├── SupplierEmptyState.tsx
│   └── SupplierStatusBadge.tsx
├── hooks/               # TanStack Query hooks (data fetching + mutations)
│   ├── useSuppliers.ts
│   ├── useSupplier.ts
│   ├── useCreateSupplier.ts
│   ├── useUpdateSupplier.ts
│   └── useDeleteSupplier.ts
├── services/            # Business logic layer
│   └── supplier-service.ts
├── repositories/        # Raw Supabase queries (no business logic)
│   └── supplier-repo.ts
├── types/               # TypeScript interfaces
│   └── index.ts
├── schemas/             # Zod validation schemas
│   └── index.ts
├── constants/           # Query key factory, config values
│   └── index.ts
└── __tests__/           # Unit tests
    └── validation.test.ts
```

## Key Patterns (use for all future modules)

### 1. Query Key Factory

```ts
// constants/index.ts
export const entityKeys = {
  all: ["entities"] as const,
  lists: () => [...entityKeys.all, "list"] as const,
  list: (filters: EntityFilters) => [...entityKeys.lists(), filters] as const,
  details: () => [...entityKeys.all, "detail"] as const,
  detail: (id: string) => [...entityKeys.details(), id] as const,
}
```

- Always invalidate `lists()` after mutations
- Always invalidate `details()` after updates
- One source of truth for cache invalidation

### 2. Repository (data layer)

- Pure Supabase queries only
- No business logic, no transforms
- Methods: `list`, `getById`, `insert`, `update`, `delete`, `count*`
- Every method takes `storeId` as first parameter

### 3. Service (business layer)

- Business rules live here
- Transforms (empty string → null)
- Delete guards (check product count before delete)
- Calls repository, not Supabase directly

### 4. Hooks (TanStack Query)

- One hook per operation: `useEntities`, `useEntity`, `useCreateEntity`, etc.
- `staleTime: 30_000` for list and detail queries
- Mutations invalidate `lists()` and `details()` on success
- `enabled: !!storeId` prevents execution without store context

### 5. Pages (Next.js App Router)

- Server component checks auth, then renders client component
- Client component uses `useStoreId()` and hooks
- Three pages: `list/`, `new/`, `[id]/`

## Creating the Next Module (Categories, Products, etc.)

1. Copy `features/suppliers/` → `features/{entity}/`
2. Rename all files and identifiers
3. Update repository methods to match new table
4. Update Zod schema with new validation rules
5. Create pages at `app/(app)/{entity}/`

No architectural changes needed — the pattern repeats exactly.

## Key Decisions

| Decision | Rationale |
|---|---|
| Repository separated from Service | Database changes don't affect business logic |
| Hooks use TanStack Query | Caching, deduplication, automatic invalidation |
| Zod + react-hook-form | Type-safe validation, schema as single source of truth |
| `useStoreId()` from shared hooks | All modules read store_id from one place |
| Query key factory | Precise cache invalidation, no stale data |
| Immutable transactions (DB) | Audit trail integrity — enforced at database level |
| `staleTime: 30_000` | Reduce network requests without sacrificing freshness |
| Delete guard in service | Prevents accidental deletion of linked suppliers |
