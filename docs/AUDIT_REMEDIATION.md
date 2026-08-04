# Audit Remediation Plan — 74 → 95

Target: raise the engineering audit score from **74/100** to **95/100** by closing gaps in the lowest-scoring categories while preserving the strengths called out in the review (4-layer architecture, immutable audit trail, `record_stock_movement` RPC, documentation discipline).

## Current vs Target (weighted)

| # | Category | Weight | Current | Target | Δ weighted |
|---|----------|--------|---------|--------|------------|
| 1 | Architecture & System Design | 15% | 85 | 92 | +1.05 |
| 2 | Database Design | 12% | 80 | 90 | +1.20 |
| 3 | Security Engineering | 10% | 72 | 88 | +1.60 |
| 4 | Code Quality & Maintainability | 12% | 78 | 90 | +1.44 |
| 5 | **Testing & QA** | 10% | 45 | **92** | **+4.70** |
| 6 | UI/UX & Design System | 8% | 75 | 88 | +1.04 |
| 7 | **Performance Engineering** | 8% | 62 | **88** | **+2.08** |
| 8 | **DevOps & Infrastructure** | 7% | 58 | **92** | **+2.38** |
| 9 | **Accessibility** | 5% | 48 | **88** | **+2.00** |
| 10 | Product Design & ERP Completeness | 8% | 72 | 82 | +0.80 |
| 11 | Documentation | 5% | 90 | 95 | +0.25 |
| | **Projected total** | | **~74** | **~95** | **+~21** |

Categories 5, 7, 8, and 9 drive most of the lift. Architecture and documentation are already strong — incremental polish only.

---

## Phase 1 — P0 blockers (Week 1) ✅ in progress

### 1.1 Testing & QA (45 → 85+)

**Problem:** Stock accounting logic (`record_stock_movement`, insufficient-stock guard, `hasCurrentStock`, SKU generation) had no regression net.

**Deliverables:**

| Item | Status |
|------|--------|
| Shared Supabase chain mock (`src/shared/test/supabase-mock.ts`) | ✅ |
| Repo integration tests (supplier pattern extended) | ✅ supplier-repo |
| Service tests: `inventoryService`, `productService`, `stockInService`, `stockOutService`, `scannerService` | ✅ |
| Component tests: Modal a11y, Table sort, Input errors | ✅ partial |
| Vitest `setupFiles` for jest-dom globally | ✅ |

**Still needed for 92+:**

- [ ] Playwright smoke suite (`login`, `stock-in`, `stock-out` happy path)
- [ ] Contract tests for `record_stock_movement` RPC (Supabase local or test project)
- [ ] Coverage gate in CI (`vitest --coverage`, threshold 60% services)

### 1.2 Migration tooling (DevOps P0)

**Problem:** 19 SQL files in `docs/migrations/` with no runnable baseline for new environments.

**Deliverables:**

| Item | Status |
|------|--------|
| `docs/migrations/README.md` — canonical order + fresh vs upgrade paths | ✅ |
| `scripts/db-migrate.mjs` — applies ordered migrations via `psql` when `DATABASE_URL` set | ✅ |
| `npm run db:migrate` script | ✅ |
| Migration `019_audit_remediation.sql` — composite index + idempotent trigger backfill | ✅ |

---

## Phase 2 — P1 security & performance (Week 2)

### 2.1 Security (72 → 88)

| Gap | Action | Status |
|-----|--------|--------|
| CSP `unsafe-inline`/`unsafe-eval` | Nonce-based CSP via Next.js middleware (requires inline script audit) | 🔲 |
| `as any` in repos | Run `supabase gen types` → `src/shared/types/database.ts`; remove casts | 🔲 |
| No HTTP rate limiting | Add `@upstash/ratelimit` on `/api/*` + auth routes | 🔲 |
| `generate_transaction_reference` granted to all | Restrict to service role / RPC-only path | 🔲 |

### 2.2 Performance (62 → 88)

| Gap | Action | Status |
|-----|--------|--------|
| `createBrowserSupabase()` per repo call | Module-level singleton in `supabase-browser.ts` | ✅ |
| `listSkus` O(n) in memory | `skuExists()` point lookups in `generateUniqueSku` | ✅ |
| Dashboard RPC repeated joins | Consolidate CTEs in migration 020 (optional) | 🔲 |
| No RSC data streaming | Server-fetch KPIs on dashboard page shell | 🔲 |
| framer-motion 40KB | Used on marketing pages — lazy-load marketing route or replace with CSS | 🔲 |

---

## Phase 3 — P2 quality gates & accessibility (Week 3)

### 3.1 DevOps (58 → 92)

| Item | Status |
|------|--------|
| GitHub Actions: lint + typecheck + test on PR | ✅ |
| Enhanced `/api/health` (version, uptime, optional DB ping) | ✅ |
| `proxy.ts` documented as Next.js 16 auth middleware | ✅ DEVELOPMENT.md |
| `*.tsbuildinfo` in `.gitignore` | ✅ already present |
| Structured logging (pino) + Sentry hook points | 🔲 |

### 3.2 Accessibility (48 → 88)

| Gap | Action | Status |
|-----|--------|--------|
| brand-500 on white = 3.0:1 | Use brand-600/700 for body text links; reserve brand-500 for large UI | ✅ |
| No focus trap in modals | Already implemented — add regression test | ✅ |
| Form errors not linked | Input already has `aria-describedby` — extend Select | 🔲 |
| No `aria-sort` on tables | Already on Table — verify all list pages pass sort props | ✅ |
| Toast live region | Already `aria-live="polite"` | ✅ |
| Bottom nav active state | `aria-current="page"` | ✅ |
| `useStoreId()` silent no-op | Expose `isLoading` from auth context | ✅ |

---

## Phase 4 — P3 product completeness (Week 4+, optional for 95)

These improve **Product Design (72 → 82+)** but are not required to hit 95 if Phases 1–3 land fully.

| Feature | Effort | Impact |
|---------|--------|--------|
| RETURN / DAMAGE transaction UI | 2–3 days | ERP completeness |
| CSV export (transactions, inventory) | 1 day | Operations |
| Low-stock email/push notifications | 2 days | Proactive ops |
| Purchase order workflow | 1 week | Full ERP |
| Dark mode tokens | 1 day | UX polish |
| `image_url` preview + validation | 0.5 day | Form completeness |

---

## Verification checklist

Before claiming **95/100**, confirm:

```bash
npm run lint          # zero errors on changed files
npm run typecheck     # tsc --noEmit
npm test              # 200+ tests, all service critical paths covered
npm run build         # production build passes
npm run db:migrate    # dry-run lists 19 migrations in order
```

Manual smoke:

1. Register → create supplier → category → product → stock in → stock out → verify transaction history
2. Delete product with stock → blocked; archive → allowed
3. Modal: Tab cycles inside dialog; Escape closes; focus returns
4. Bottom nav: active item has `aria-current="page"`
5. `/api/health` returns `{ status: "ok", version, timestamp }`

---

## What already improved since the original audit

Several findings in the audit report are **already addressed** in the current codebase:

- **173 tests** (was 116) including repo, service, and component tests
- **Modal** — focus trap, `role="dialog"`, `aria-modal="true"`
- **Table** — row skeletons on refetch, `aria-sort` on headers
- **Input** — `aria-describedby` + `role="alert"` on errors
- **Toast** — `aria-live="polite"`, `role="alert"` on errors
- **Scanner** — defensive camera cleanup in `useScanner` (StrictMode-safe)
- **Scanner service layer** — `scannerService.lookup` exists
- **`/api/health`** — health route present
- **`useStoreId`** — returns `null` (not empty string) when unauthenticated

Re-score after Phase 1–3 completion using the same rubric weights above.
