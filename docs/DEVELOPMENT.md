# Development Guide

## Project layout

```
src/
├── app/                 # Next.js App Router pages
│   ├── (app)/           # Authenticated app shell
│   └── api/             # Route handlers (health, future APIs)
├── features/            # Domain modules (4-layer pattern)
└── shared/              # UI kit, hooks, lib, utils

docs/
├── migrations/          # Canonical SQL migrations
└── *-module.md          # Per-feature documentation

proxy.ts                 # Next.js 16 auth middleware (session refresh + redirects)
scripts/db-migrate.mjs     # Migration runner
```

## Auth middleware (`proxy.ts`)

Next.js 16 uses `proxy.ts` at the project root (replacing the older `middleware.ts` convention in this codebase). It:

1. Refreshes Supabase session cookies on every request
2. Redirects unauthenticated users to `/login` (except `/`, `/login`, `/register`)
3. Redirects authenticated users away from auth pages
4. Bypasses `/api/*` routes (e.g. `/api/health`)

Tests: `src/features/auth/__tests__/proxy.test.ts`

## Layer rules

| Layer | Responsibility | Must not |
|-------|----------------|----------|
| Repository | Supabase queries only | Business logic |
| Service | Validation, sanitization, guards | Direct UI concerns |
| Hook | TanStack Query cache | Fetch in components |
| Component | Presentation | Data fetching |

Every repository method takes `storeId` as its first argument.

## Testing

```bash
npm test              # run once
npm run test:watch    # watch mode
```

- **Schema tests** — Zod happy/sad paths per module
- **Service tests** — mock repositories; cover stock guards, SKU generation, delete blocks
- **Repo tests** — mock Supabase chain via `src/shared/test/supabase-mock.ts`
- **Component tests** — `@testing-library/react` for shared UI

Vitest setup: `vitest.setup.ts` loads `@testing-library/jest-dom`.

### Adding a service test

```typescript
vi.mock("../repositories/my-repo", () => ({
  myRepo: { list: vi.fn() },
}))

import { myRepo } from "../repositories/my-repo"
import { myService } from "../services/my-service"

const repo = vi.mocked(myRepo)
```

## Database changes

1. Add a new numbered file under `docs/migrations/` (idempotent SQL)
2. Append the filename to `CANONICAL_ORDER` in `scripts/db-migrate.mjs`
3. Document in `docs/migrations/README.md`
4. Run locally: `DATABASE_URL=... npm run db:migrate`

Stock writes **must** go through the `record_stock_movement` RPC (migration 016). Direct inserts on `inventory` / `inventory_transactions` are revoked for authenticated users.

## Supabase client

Browser repos use a **singleton** from `src/shared/lib/supabase-browser.ts`:

```typescript
import { createBrowserSupabase } from "@/shared/lib/supabase-browser"
```

Do not instantiate a new client per method call.

## Store ID hook

```typescript
import { useStoreId, useStoreIdLoading } from "@/shared/hooks/useStoreId"

const storeId = useStoreId()           // null until profile loads
const isStoreLoading = useStoreIdLoading()

const { data } = useProducts(storeId!, { enabled: !!storeId && !isStoreLoading })
```

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every PR:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm test`
5. `npm run build` (with placeholder env vars)

## Audit remediation

See [`docs/AUDIT_REMEDIATION.md`](./AUDIT_REMEDIATION.md) for the scored gap list and phased plan (74 → 95 target).

## Common issues

| Symptom | Fix |
|---------|-----|
| Build fails with missing env | Set `NEXT_PUBLIC_SUPABASE_*` in `.env.local` |
| Turbopack spawn error | `next build --webpack` |
| Hooks return empty data on first paint | Check `enabled: !!storeId && !useStoreIdLoading()` |
| Migration fails mid-run | Fix SQL, re-run from failed file (migrations are idempotent) |
