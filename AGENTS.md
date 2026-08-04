<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Context (Phase 0–20.5 Complete)

## Overview
Inventory management system for a single store owner. Next.js 15 App Router + Supabase (PostgreSQL) + TanStack Query v5 + Tailwind CSS + Zod + react-hook-form. Runs on macOS. Single-owner auth (email/password via Supabase Auth).

## Working Directory
`/Users/4star/Documents/inventory/inventory-management/`

## Running the App
```bash
npm run dev
```

## Build & Test
- Build: `/usr/local/bin/node node_modules/.bin/next build` — currently passes with zero errors (use `--webpack` if Turbopack fails with `spawning node pooled process: No such file or directory` — that's `node` missing from PATH in the spawned process, an environment quirk, not a code error)
- Test: `/usr/local/bin/node node_modules/.bin/vitest run` — 242/242 tests pass (35 test files)
- TypeCheck: `/usr/local/bin/node node_modules/.bin/tsc --noEmit` (part of build)
- Lint: `/usr/local/bin/node node_modules/.bin/eslint` (not part of build; pre-existing `as any` resolver pattern across forms produces errors)

## Master Prompt
- `docs/MASTER_PROMPT.md` — full project context, roadmap, teaching style, engineering principles

## Architecture (4-Layer Pattern)
All CRUD modules follow this exact dependency chain:

```
Pages (app/(app)/{entity}/)
  → Components (features/{entity}/components/)
    → Hooks (features/{entity}/hooks/) [TanStack Query]
      → Services (features/{entity}/services/) [Business logic]
        → Repository (features/{entity}/repositories/) [Supabase queries]
          → PostgreSQL (via RLS)
```

### Layer Rules
- **Repository**: Pure Supabase queries only. No business logic. Methods: `list`, `getById`, `insert`, `update`, `delete`, `count*`. Every method takes `storeId` as first param.
- **Service**: Business rules. Sanitize inputs (empty string → null). Delete guards. Calls repository only.
- **Hooks**: One per operation (`useEntities`, `useEntity`, `useCreateEntity`, etc). `staleTime: 30_000`. `enabled: !!storeId`. Mutations invalidate `lists()` and `details()` on success.
- **Components**: Presentation-only. No data fetching. Receive props from parent.
- **Pages**: Server component checks auth, renders client component. Client uses `useStoreId()` + hooks.

### File Template Per Module
```
features/{entity}/
├── types/index.ts          — TypeScript interfaces
├── schemas/index.ts        — Zod validation (z.object with refinements)
├── constants/index.ts      — Query key factory, enums, defaults
├── repositories/{entity}-repo.ts
├── services/{entity}-service.ts
├── hooks/use{Entities}.ts
├── hooks/use{Entity}.ts
├── hooks/useCreate{Entity}.ts
├── hooks/useUpdate{Entity}.ts
├── hooks/useDelete{Entity}.ts
├── hooks/useArchive{Entity}.ts  (if archive-based)
├── components/{Entity}Table.tsx
├── components/{Entity}Form.tsx
├── components/{Entity}Details.tsx
├── components/{Entity}DeleteDialog.tsx
├── components/{Entity}EmptyState.tsx
├── components/{Entity}StatusBadge.tsx
├── __tests__/schema.test.ts
└── index.ts                 — Barrel export
```

### Pages Template
```
app/(app)/{entity}/
├── page.tsx                 — Server component → renders client list
├── new/page.tsx             — Create form
└── [id]/
    ├── page.tsx             — Detail view
    └── edit/page.tsx        — Edit form (pre-populated)
```

## Data Model (Locked)

### Tables
1. **stores** — `id UUID PK, name TEXT, created_at`
2. **profiles** — `id UUID PK (FK users), store_id UUID FK, role TEXT`
3. **categories** — `id UUID PK, store_id UUID FK, name TEXT, description TEXT?, status TEXT DEFAULT 'active', display_order INT DEFAULT 0`. UNIQUE(store_id, LOWER(name)).
4. **suppliers** — `id UUID PK, store_id UUID FK, name TEXT, contact_name TEXT?, email TEXT?, phone TEXT?, status TEXT DEFAULT 'active'`. UNIQUE(store_id, LOWER(name)).
5. **products** — `id UUID PK, store_id UUID FK, category_id UUID FK NOT NULL, supplier_id UUID FK NOT NULL, sku TEXT, name TEXT, barcode TEXT? UNIQUE, qr_code TEXT? UNIQUE, purchase_price NUMERIC(10,2), selling_price NUMERIC(10,2), unit TEXT, min_stock INT DEFAULT 0, status TEXT DEFAULT 'active' CHECK IN ('active','archived'), image_url TEXT?`. UNIQUE(store_id, sku). CHECK(selling_price >= purchase_price). Partial unique indexes on barcode/qr_code (WHERE NOT NULL).
6. **inventory** — (Phase 7) `product_id UUID FK, quantity INT, updated_at`
7. **inventory_transactions** — (Phase 7, extended 8/10/11/12) `product_id UUID FK?, type transaction_type enum (STOCK_IN, STOCK_OUT, ADJUSTMENT, TRANSFER, RETURN, DAMAGE), quantity INT, unit_cost NUMERIC(10,2), supplier_id UUID FK?, invoice_number TEXT?, received_by TEXT?, transaction_date TIMESTAMPTZ, reference TEXT?, notes TEXT?, product_name TEXT?, product_sku TEXT?, store_id UUID?, created_at, inventory_before INT?, inventory_after INT?, status TEXT DEFAULT 'completed', updated_at, category_id UUID?, category_name TEXT?`. `product_id` FK is ON DELETE SET NULL; snapshots (name/sku/store_id/category) survive product deletion and stay visible under RLS. Reference auto-generated via `generate_transaction_reference(type)` → `STKIN-000001` when blank. Immutable — no UPDATE/DELETE policies.
8. **sessions** — (Phase 7, maybe) for barcode scan sessions

### RLS
All tables have `store_id = auth.uid()` policy via helper function. Supabase RLS enforced at DB level.

### Migrations
- `docs/migrations/001_create_stores_profiles.sql` — Base tables
- `docs/migrations/002_create_business_tables.sql` — Categories, suppliers, products (base)
- `docs/migrations/003_create_inventory_tables.sql` — Inventory + transactions (not yet applied)
- `docs/migrations/004_create_inventory_transaction_tables.sql` — (not yet applied)
- `docs/migrations/005_create_products.sql` — Never run. DB is based on 002 + manual ALTERs (added qr_code, made category_id/supplier_id NOT NULL, added CHECK constraints, added partial unique indexes).
- `docs/migrations/010_add_stock_in_fields.sql` — Adds unit_cost, supplier_id, invoice_number, received_by, transaction_date to inventory_transactions
- `docs/migrations/011_add_stock_out_fields.sql` — Adds selling_price, customer_name, sold_by to inventory_transactions
- `docs/migrations/012_preserve_transaction_history.sql` — Adds product_name/product_sku/store_id snapshots to inventory_transactions; product_id FK → ON DELETE SET NULL (nullable); RLS policies rewritten to match on store_id so a deleted product's history stays visible
- `docs/migrations/013_search_performance.sql` — pg_trgm indexes on inventory_transactions (product_name/product_sku/reference/customer_name) and products (name/sku/barcode); transactions RLS SELECT simplified to `store_id = own store`
- `docs/migrations/014_enable_realtime.sql` — Adds products, categories, suppliers, inventory, inventory_transactions to the `supabase_realtime` publication (required for dashboard auto-refresh; dashboard still works with 30s staleTime without it). Idempotent — skips tables already in the publication (e.g. auto-added via the Supabase dashboard Realtime toggle).
- `docs/migrations/015_transaction_history.sql` — Phase 12. Adds inventory_before/inventory_after, status (default 'completed'), updated_at, category_id/category_name snapshots + backfill, extends the `transaction_type` enum (ADJUSTMENT/TRANSFER/RETURN/DAMAGE), reference sequences + `generate_transaction_reference(type)` (SECURITY DEFINER → STKIN-000001 etc.), indexes (status, type, category_id, (store_id, created_at DESC), category_name trgm). Idempotent.
- `docs/migrations/016_stock_movement_rpc.sql` — Phase 12.5 critical fix. COALESCEs p_unit_cost/p_selling_price in `record_stock_movement` to prevent NULL constraint violations from 010/011. search_path hardened to `''`. RLS drops extended to cover BOTH Lineage-A and Lineage-B policy names. Idempotent.
- `docs/migrations/017_schema_reconciliation.sql` — Phase 12.5. Adds missing columns (products.purchase_price/selling_price/unit/min_stock/qr_code/image_url, categories.display_order, profiles.role), CHECK constraints, partial unique indexes, uq_suppliers_store_name, product-delete guard trigger, redefines record_stock_movement + generate_transaction_reference with hardened search_path, RLS drops for both lineages. Idempotent.
- `docs/migrations/018_dashboard_summary_rpc.sql` — Phase 12.5 perf. SECURITY INVOKER RPC `get_dashboard_summary` that aggregates KPIs, inventory summary, low/out-of-stock lists, range transactions, donuts, and recent activity in a single SQL call. App uses RPC-first with graceful fallback to the original 12-query path (PGRST202 → fallback) so the dashboard works before this migration is applied. Idempotent.

## Completed Phases

### Phase 0 — Discovery
- Problem: Manual inventory tracking is error-prone
- Solution: Web app for single store owner
- Stack: Next.js + Supabase + TypeScript

### Phase 0.5 — System Design
- 13 screens identified
- Store_id on all tables (nullable, for future multi-store)
- Feature-colocated folder structure
- Hybrid business logic (Zod + DB + service)

### Phase 1 — Project Foundation
- Next.js project scaffolded
- TypeScript configured
- Dependencies: tanstack/react-query, react-hook-form, @hookform/resolvers, zod, lucide-react, supabase-js
- Supabase connected
- Base layouts with sidebar navigation

### Phase 2 — Authentication
- Supabase Auth (email/password)
- Login page
- Auth middleware (redirect unauthenticated users)
- Logout button
- Auth provider wrapping the app

### Phase 2.5 — Design System
- Shared UI components: Button, Input, Select, Table, Pagination, Modal, Toast, Card, Badge, Skeleton
- Located in `src/shared/ui/`
- Consistent Tailwind styling

### Phase 3 — Database Design
- All tables with FKs, constraints, RLS policies
- Migration scripts in `docs/migrations/`
- Seed data script

### Phase 3.5 — Landing Page
- Dashboard/summary view after login
- Quick navigation to all modules

### Phase 4 — Suppliers
- Full CRUD with 4-layer pattern (first module — established pattern)
- Archive-based soft delete
- Supplier list with search
- `docs/supplier-module.md`

### Phase 5 — Categories
- Same 4-layer pattern as Suppliers
- Delete blocked if products exist (service checks countProducts)
- Product count shown in list (LEFT JOIN)
- Sorted by display_order → name
- `docs/category-module.md`

### Phase 6 — Products (just completed)
- 12-field form: name, sku, barcode, qr_code, category_id, supplier_id, purchase_price, selling_price, unit, min_stock, status, image_url
- Filters memoized with useMemo to prevent TanStack Query cache churn
- Search debounced via useDeferredValue
- Archive-over-delete strategy (hard delete only if no inventory records)
- Reactivate action (`useRestoreProduct` → status='active') for archived products in the list
- Permanent delete action wired in the list (blocked only while product has stock; stock-in/stock-out history preserved via denormalized name/sku/store_id snapshots + ON DELETE SET NULL)
- selling_price >= purchase_price validated in Zod + DB CHECK
- Barcode/QR code optional but unique if provided (partial unique indexes)
- per-product min_stock (not global)
- 16 validation tests
- `docs/product-module.md`

## Key Decisions & Conventions

| Decision | Rationale |
|---|---|
| Archive over hard delete | Products with inventory history can't be deleted; status='archived' |
| `status` field (not `discontinued`) | Supports future statuses beyond discontinued |
| Supplier + Category NOT NULL | Every product must belong to both |
| Partial unique indexes on barcode/qr_code | Optional fields must be unique only when provided |
| Selling price >= purchase price | Prevent data entry errors, enforced at 2 layers |
| per-product min_stock | More flexible than global threshold |
| 30s staleTime | Balance freshness vs network requests |
| Query key factory | Precise cache invalidation (all, lists, details) |
| Feature colocation | Each module self-contained under features/ |
| Shared hooks in `src/shared/hooks/` | `useStoreId()` used by all modules |
| Barrel exports | `features/{entity}/index.ts` re-exports public API |

## Shared Hooks Location
`src/shared/hooks/` contains:
- `useStoreId.ts` — reads store_id from user profile, used by every module's hooks

### Phase 7 — Inventory (completed)
- 2 tables: inventory (current stock) + inventory_transactions (immutable audit trail)
- Inventory list (`app/(app)/inventory/`) — stock levels with low-stock highlighting
- Status computed at service layer (in_stock, low_stock, out_of_stock, archived)
- `docs/inventory-module.md`

### Phase 8 — Stock In (Goods Receiving — completed)
- Full 4-layer module under `features/stock-in/` (separate from `features/inventory/`)
- Form: Transaction Date, Received By, Supplier, Product, Quantity, Unit Cost, Reference, Invoice Number, Notes
- Cross-module dependency: Stock In service updates inventory quantity via inventory repo
- DB migration adds `supplier_id`, `unit_cost`, `invoice_number`, `received_by`, `transaction_date` to `inventory_transactions`
- 16 schema validation tests
- Routes: `app/(app)/stock-in/` (list, new, detail)
- Nav updated: Stock In added to sidebar + bottom nav
- `docs/stock-in-module.md`

### Phase 9 — Stock Out (Sales — just completed)
- Full 4-layer module under `features/stock-out/`
- Form: Product, Quantity, Selling Price, Reference, Customer Name, Notes, Sold By
- Available stock display with real-time query on product selection
- Insufficient stock blocked at service layer before any writes
- Archived products blocked at service layer
- Inventory deduction: `new_qty = current_qty - quantity_sold`
- 15 schema validation tests
- Routes: `app/(app)/stock-out/` (list, new, detail)
- Nav updated: Stock Out added to sidebar + bottom nav
- `docs/stock-out-module.md`

### Phase 10 — Hybrid Product Identification & Label System (just completed)
- Hybrid identification: DB stores only text (sku, barcode, qr_code); images generated on demand, never stored
- Auto-SKU generation when SKU blank (`utils/sku-utils.ts` + unique suffix logic in `productService.generateUniqueSku`)
- Auto-set `barcode = sku` and `qr_code = sku` when left blank (MVP) in `productService.create`
- Dynamic barcode (jsbarcode → SVG) + QR (qrcode → data URL) components under `components/labels/`
- `ProductLabel` on Product Detail: print label (in-document `@media print`) + PNG downloads
- Scanner module `features/scanner/`: camera scan via `html5-qrcode` (`useScanner`), lookup by barcode/QR/SKU (`scannerRepo`/`scannerService`)
- `BarcodeSearchField` + `ScannerOverlay` integrated into Stock In and Stock Out forms (sets `product_id`)
- Barcode icon indicator in Product list; Product form "Generate" SKU button (create mode)
- 18 new tests (sku-utils + label-utils)

### Phase 11 — Dashboard & Business Analytics (just completed)
- Full 4-layer module under `features/dashboard/`; page at `app/(app)/dashboard/`
- KPI cards: total products, categories, suppliers, inventory total + purchase/selling value + profit potential, today's stock-in/out counts
- Inventory summary + low-stock widget (`out_of_stock` qty<=0, `low_stock` 0<qty<=min_stock, active only)
- Recent activity feed + quick actions (Stock In / Stock Out / New Product)
- Charts via recharts v3.10.1, lazy-loaded (`ssr: false`): stock-in-vs-out bar, net movement line, transaction counts, category/supplier/status donuts
- Filters: date range (default last 30 days), category, supplier, status; time metrics on `created_at`
- Service runs 12 repo queries in parallel (`Promise.all`); pure math in `utils/aggregate.ts`
- Realtime auto-refresh via `useDashboardRealtime` (postgres_changes on 5 tables; requires migration 014)
- All queries verified against live DB; 13 unit tests; zero lint errors on dashboard files
- `docs/dashboard-module.md`

### Phase 12 — Transaction History & Activity Log (just completed)
- `type` column is a Postgres enum (`transaction_type`), extended via `ALTER TYPE ... ADD VALUE` (not a CHECK)
- Migration 015: `inventory_before`/`inventory_after`, `status` (default completed), `updated_at`, `category_id`/`category_name` snapshots, reference sequences + `generate_transaction_reference(type)` DB function (SECURITY DEFINER, `nextval`, fills only blank refs)
- Stock In/Stock Out now record before/after, generated reference (STKIN-000001 / STKOUT-000001), category snapshot, status='completed'; `inventory_after = before ± qty` written once (transactions stay immutable)
- New read-only module `features/transactions/`: unified list + detail over `inventory_transactions`
- Server-side pagination (`.range()` + exact count), sort whitelist, search on top-level snapshot columns (product_name/product_sku/reference/category_name/customer_name), supplier-name search via two-step suppliers lookup, category filter via snapshot `category_id`
- Activity timeline with typed icons + signed quantities
- Routes: `/transactions`, `/transactions/[id]`; nav (Sidebar/BottomNav/Header) + dashboard RecentActivity/QuickActions wired
- 8 schema tests; live DB verification 14/14 PASS; `docs/transactions-module.md`

### Phase 12.5 — Audit Hardening (just completed)
- **T1 Criticals**: Fixed RPC `record_stock_movement` NULL-violations (COALESCE on p_unit_cost/p_selling_price); hardened search_path to `''`; created `017_schema_reconciliation.sql` (missing columns, triggers, CHECKs, RLS drops for both lineages); product-delete guard trigger (`trg_prevent_deleting_stocked_product`)
- **T2 Security**: `getClientIp(headerList)` extracts LAST x-forwarded-for hop (trusted edge, not attacker-spoofable first); `store_id` defense-in-depth filters added to all `getById` chains (transactions, stock-in, stock-out) + hooks + detail pages; supplier delete guard now returns `{success, blocked, warning}` with duplicate-name check via `findByName`
- **T3 UX**: Stock-in list now fetches suppliers for filter dropdown; removed dead `product_id` filter from stock-out; removed non-existent `/settings` nav item; stock-in/out create pages show success toasts before redirect + `role="alert"` on error; mobile menu fully wired (app layout → `mobileMenuOpen` state, Header `onMenuClick`, Sidebar backdrop + Escape-to-close + close button)
- **T4 a11y**: `aria-label` on all search inputs; `scope="col"` on all custom table headers; Button/Input/Select switched from low-contrast `focus:ring-gray-900/10` to visible `focus-visible:ring-brand-500`; error text `text-red-500` → `text-red-700`; helper/empty-state text `text-gray-400` → `text-gray-500`; BottomNav touch target fills full nav height (56px)
- **T5 correctness**: Inventory status-filter pagination now fetches all matching rows then paginates client-side (exact pageCount); low_stock boundary aligned to `quantity <= min_stock` (matches dashboard); dashboard multi-year bucketing now includes year when range spans year boundary; `dashboardKeys` gets `as const`
- **T6 tests**: 190 tests / 26 files — added rate-limit (10), proxy redirect matrix (9), supplier-repo (9), inventory-service (4), dashboard-service (3), useStockInDetail hook (3); fixed SupabaseClient import (`@supabase/supabase-js` not `@supabase/ssr`); sanitize null→undefined for optional string fields
- **T7 perf**: `018_dashboard_summary_rpc.sql` — single-call Postgres RPC for dashboard aggregation; app wired RPC-first with PGRST202 fallback to original 12-query path; dashboard service refactored into `getSummaryViaRpc`/`getSummaryViaQueries`/`mapRpcResult`

### Phase 13 — Architecture Improvements (just completed)
- **Suspense streaming**: `<Suspense>` wraps `{children}` in `(app)/layout.tsx` with `AppShellSkeleton` fallback — enables Next.js streaming for all route transitions
- **Route-level error boundaries**: 8 `error.tsx` files created (categories, dashboard, inventory, products, stock-in, stock-out, suppliers, transactions) — errors now isolated to route level, app shell remains functional
- **Per-route loading states**: 14 `loading.tsx` files created — context-appropriate skeletons for list pages (table rows), form pages (form fields), and detail pages (key-value rows)
- **ChartsSection Suspense**: Dashboard dynamic import wrapped in `<Suspense>` with skeleton fallback
- **Error recovery standardized**: Categories and Suppliers list pages now use shared `<ErrorState>` with retry button (previously had static error text with no recovery)
- **Skeleton standardization**: Products and Inventory list pages replaced inline `animate-pulse` divs with shared `<Skeleton>` component for consistency

### Phase 14 — Security Hardening (just completed)
- **Service role key removed**: `SUPABASE_SERVICE_ROLE_KEY` removed from `env.d.ts` type declarations — prevents accidental import in server actions
- **CSRF protection**: Next.js Server Actions have built-in Origin header validation. CSP `form-action 'self'` provides additional protection in production. Custom CSRF tokens removed due to proxy cookie conflicts.
- **Persistent rate limiting**: Rate limiter upgraded from in-memory Map to Upstash Redis via REST API when `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are configured; falls back to in-memory for local dev. `checkRateLimit` is now async
- **Logout rate limiting**: Added rate limiting to logout action (previously unprotected)
- **Search input sanitization**: `sanitizeSearch()` strips PostgREST filter characters (`%`, `.`, `(`, `)`, `*`, `,`) before passing to `.ilike()` and `.or()` — applied to categories, transactions, inventory, dashboard, scanner, stock-in, stock-out repos
- **Password policy strengthened**: Minimum 8 characters (was 6), maximum 128, requires at least one letter and one number
- **Defense-in-depth store_id**: Added explicit `.eq("store_id", storeId)` to `stock-in-repo.list()` and `stock-out-repo.list()` — previously relied solely on RLS
- **Test count**: 193 tests / 26 files (+3 new auth schema tests for password validation)

### Phase 15 — Testing Infrastructure (just completed)
- **Vitest coverage configured**: `v8` provider, `test:coverage` script, thresholds: statements 50%, branches 40%, functions 40%, lines 50%
- **Utility tests**: 11 `sanitize-search` tests (stripPostgREST filter chars, edge cases, whitespace handling)
- **Mutation hook tests**: `useCreateProduct`, `useDeleteProduct`, `useStockInCreate`, `useStockOutCreate` — mock service, verify invalidateQueries calls on success, surface errors, track isSubmitting state
- **Component tests**: `CategoryForm` (submit, cancel, validation), `SupplierForm` (submit, cancel, validation), `Table` (columns, render, sort, scope, skeleton, empty, error)
- **Integration test**: Category repo CRUD lifecycle (create → list → update → soft delete → archive → restore → hard delete)
- **Test count**: 242 tests / 35 files (+49 new tests)
- **All verifications pass**: TSC clean, ESLint clean, vitest 242/242, build clean

### Phase 16 — UX/UI Improvements (just completed)
- **Optimistic updates**: `useCreateProduct`, `useDeleteProduct`, `useStockInCreate`, `useStockOutCreate` now update the query cache instantly via `onMutate` → snapshot → update → `onError` rollback → `onSettled` invalidate. Users see the new/deleted item immediately without waiting for server response.
- **Dark mode**: Tailwind v4 CSS-first (`@custom-variant dark`). ThemeProvider manages `.dark` class on `<html>`, persists to localStorage, respects `prefers-color-scheme`. ThemeToggle in Header cycles light → dark → system. Dark tokens added for: background, foreground, muted, border, input, ring. All shared UI components (Card, Input, Select, Button, Table, Sidebar, Header, BottomNav, Toast, Dropdown, EmptyState, ErrorState, Skeleton) have `dark:` variants.
- **Toast standardization**: All 11 consumer files switched from `toast("success", msg)` → `success(msg)` / `error(msg)` / `warning(msg)` convenience methods. Destructuring updated to only import used methods.
- **Empty state standardization**: 6 module-specific empty states (Category, Supplier, Inventory, StockIn, StockOut, Transactions) rewritten to use shared `<EmptyState>` component with Lucide icons. Removed inline JSX and raw SVGs. Consistent sizing, colors, and structure across all modules.

### Phase 17 — Production Readiness (just completed)
- **Error logging**: `reportError()` utility (`src/shared/lib/error-logger.ts`) — captures errors with context (boundary, URL, timestamp, user agent), persists to localStorage (max 50), sends to `NEXT_PUBLIC_ERROR_ENDPOINT` via `fetch` when configured. Updated all 10 error boundaries (global, root, 8 route-level) to use `reportError()` instead of bare `console.error`.
- **Web Vitals**: `reportWebVitals()` utility (`src/shared/lib/web-vitals.ts`) — native PerformanceObserver API, tracks FCP, LCP, FID, CLS, TTFB, INP with good/needs-improvement/poor ratings. Sends to `NEXT_PUBLIC_VITALS_ENDPOINT` via `sendBeacon`. Colored dev console output. Initialized in Providers via `useEffect`.
- **SEO**: Added Twitter Card meta tags (`summary_large_image`), `og:url`, `og:image`, `robots` directive (index, follow, googleBot), expanded description. Manifest linked in root layout.
- **PWA**: Created `public/site.webmanifest` with app name, theme color, start_url (`/dashboard`), display standalone, icons (192, 512).
- **Deployment**: Created `vercel.json` (build command, security headers). Updated `.env.example` with `NEXT_PUBLIC_SITE_URL`, `UPSTASH_REDIS_REST_*`, `NEXT_PUBLIC_ERROR_ENDPOINT`, `NEXT_PUBLIC_VITALS_ENDPOINT`. Removed `SUPABASE_SERVICE_ROLE_KEY` from env example.

### Phase 18 — Enterprise Polish & Final Optimization (just completed)
- **Framer Motion removed**: Replaced with CSS animations. Created `FadeIn` component (`src/shared/ui/FadeIn.tsx`) using IntersectionObserver + CSS transitions. Supports `direction`, `delay`, `once` props. Respects `prefers-reduced-motion`. All 7 Marketing components rewritten. ~45KB removed from bundle.
- **Query key factories**: Added `options(storeId)` to `productKeys`, `supplierKeys`, `dashboardKeys`; added `available(productId)` to `stockOutKeys`. Replaced 7 hardcoded query key strings across 4 files. All cross-module invalidation now uses factory functions.
- **Console cleanup**: Replaced 3 ad-hoc `console.error`/`console.warn` calls with `reportError()` in stock-in-create, dashboard-service, ProductLabel.
- **Dead code removal**: Removed 7 unused exports: `useMediaQuery`, `useStoreIdLoading`, `LOW_STOCK_THRESHOLD`, `getStoredLogs`, `clearStoredLogs`, `SkeletonCircle` (kept internal), `generateReferenceParamsSchema`.
- **Icon generation**: Created `public/favicon.svg` (blue rounded square with "I" letter). Updated manifest with SVG icon, apple-touch-icon. Updated root layout metadata with SVG favicon.
- **Bundle optimization**: Added `reactStrictMode`, `optimizePackageImports: ["lucide-react"]` to next.config.ts. Removed `serverExternalPackages` (conflicted with optimizePackageImports).
- **Accessibility**: Added `prefers-reduced-motion` support to `FadeIn` component — shows immediately when user prefers reduced motion. CSS `motion-reduce:` Tailwind classes for fallback.
- **New tests**: `query-keys.test.ts` (5 tests), `FadeIn.test.tsx` (5 tests). Total: 254 tests / 37 files.

## Key Decisions & Conventions

| Decision | Rationale |
|---|---|
| Archive over hard delete | Products with inventory history can't be deleted; status='archived' |
| `status` field (not `discontinued`) | Supports future statuses beyond discontinued |
| Supplier + Category NOT NULL | Every product must belong to both |
| Partial unique indexes on barcode/qr_code | Optional fields must be unique only when provided |
| Selling price >= purchase price | Prevent data entry errors, enforced at 2 layers |
| per-product min_stock | More flexible than global threshold |
| **Inventory transactions immutable** | **Audit trail integrity — no edit/delete** |
| Stock In update inventory via cross-module repo call | **Stock In creates transaction + updates stock level atomically** |
| **Stock Out blocked if insufficient stock** | **Service checks before any DB writes — never negative inventory** |
| **Archived products cannot be sold** | **Service rejects archived product_id before proceeding** |
| **Images never stored in DB** | **Only text (sku/barcode/qr_code); barcode/QR images generated on demand** |
| **Blank barcode/qr_code default to SKU** | **Single source of truth; MVP keeps all three values identical** |
| **SKU auto-generated when blank** | **Reduces data entry; uniqueness enforced via listSkus + suffix** |
| PostgREST `.or()` only supports top-level columns | **Embedded-resource filters (`products.name`) inside `.or()` throw a parse error. Stock In/Out search the snapshotted `product_name`/`product_sku`; Inventory does a two-step products lookup then `.in("product_id", ids)`** |
| **Dashboard RPC with PGRST202 fallback** | **`get_dashboard_summary` RPC aggregates heavy data in SQL; app gracefully falls back to 12-query path if migration 018 is not yet applied** |
| **Optional strings: undefined not null** | **Zod `.optional()` produces `string \| undefined`; sanitize converts empty strings to `undefined` (not `null`) to match the type** |
| **getClientIp takes LAST forwarded hop** | **Trusted edge appends real client; leftmost hop is attacker-spoofable** |
| **Suspense wraps children in app layout** | **Enables streaming; each route shows skeleton during server render instead of blank screen** |
| **Error boundaries per route** | **Isolates failures; sidebar/header remain functional when a route errors** |
| **Error boundary uses `unstable_retry`** | **Next.js 16 API — `reset` is deprecated, `unstable_retry` is current** |
| **CSRF via Next.js built-in** | **Server Actions validated by Origin header check; CSP form-action 'self' in production** |
| **Rate limit uses Upstash when available** | **Persistent, shared across instances; falls back to in-memory for local dev** |
| **Search inputs sanitized** | **Strip PostgREST filter chars to prevent filter injection** |
| **Password: min 8, letter + number** | **Stronger than typical MVP policy; max 128 prevents payload attacks** |
| **Optimistic updates via onMutate** | **Instant UI feedback; snapshot → update → rollback on error → invalidate on settle** |
| **Dark mode via CSS-first Tailwind v4** | **`@custom-variant dark`; ThemeProvider with localStorage persistence** |
| **Toast uses convenience methods** | **`success()`/`error()`/`warning()` instead of generic `toast(variant, msg)`** |
| **Empty states use shared component** | **All 6 modules use `<EmptyState>` with Lucide icons; consistent structure** |
| **Framer Motion replaced with CSS** | **FadeIn component uses IntersectionObserver; ~45KB removed from bundle** |
| **Query keys use centralized factories** | **All cross-module invalidation uses `xxKeys.all`; no hardcoded strings** |
| **FadeIn respects prefers-reduced-motion** | **Shows immediately when user prefers reduced motion** |
| **optimizePackageImports for lucide-react** | **Tree-shakes unused icons from bundle** |
| **console statements routed through reportError()** | **All error/warning logging goes through centralized utility** |
| **Error logging via reportError()** | **Persists to localStorage + optional remote endpoint; never breaks the app** |
| **Web Vitals via native PerformanceObserver** | **No package dependency; tracks FCP/LCP/FID/CLS/TTFB/INP with ratings** |
| **PWA manifest in public/** | **Standalone display; uses existing icon-192/icon-512 assets** |
| **vercel.json for deployment** | **Build command, security headers pre-configured** |
| 30s staleTime | Balance freshness vs network requests |
| Query key factory | Precise cache invalidation (all, lists, details) |
| Feature colocation | Each module self-contained under features/ |
| Shared hooks in `src/shared/hooks/` | `useStoreId()` used by all modules |
| Barrel exports | `features/{entity}/index.ts` re-exports public API |

## Shared Hooks Location
`src/shared/hooks/` contains:
- `useStoreId.ts` — reads store_id from user profile, used by every module's hooks

## Current File Counts
- `src/features/transactions/` — 15 source files
- `src/features/dashboard/` — 22 source files (components, hooks, repo, service, utils, types, constants, barrel, tests)
- `src/features/product/` — 29 source files (incl. utils, labels, tests)
- `src/features/scanner/` — 10 source files (types, constants, repo, service, hook, 2 components, 2 barrels, tests)
- `src/features/inventory/` — 13 source files
- `src/features/stock-in/` — 14 source files
- `src/features/stock-out/` — 14 source files
- `src/features/suppliers/` — 18 source files
- `src/features/categories/` — 18 source files
- `src/features/auth/` — 15 source files (types, schemas, services, components, hooks, tests)
- `src/app/(app)/products/` — 5 page files + loading.tsx + error.tsx
- `src/app/(app)/dashboard/` — 2 page files (page.tsx server shell + dashboard-client.tsx) + loading.tsx + error.tsx
- `src/app/(app)/inventory/` — 2 page files + loading.tsx + error.tsx
- `src/app/(app)/stock-in/` — 4 page files + loading.tsx + error.tsx (incl. new/ and [id]/)
- `src/app/(app)/stock-out/` — 4 page files + loading.tsx + error.tsx (incl. new/ and [id]/)
- `src/app/(app)/transactions/` — 4 page files + loading.tsx + error.tsx (incl. [id]/)
- `src/app/(app)/categories/` — loading.tsx + error.tsx
- `src/app/(app)/suppliers/` — loading.tsx + error.tsx
- `src/app/(app)/profile/` — 2 page files (server guard + account info client)
- **37 test files / 249 tests**
- `src/shared/offline/` — 5 source files (types, connectivity, manager, sync-service, index)
- `src/shared/lib/database.ts` — Dexie database schema
- `src/shared/hooks/useOnlineStatus.ts` — connectivity hook
- `src/shared/ui/OfflineIndicator.tsx` — offline status indicator
- `node_modules/dexie/` — local Dexie.js shim (3 files)

## Navigation & UX Notes
- Sidebar "Inventory" logo links to the landing page `/`; MarketingNav shows a "Dashboard" button only when logged in (no dashboard option when logged out)
- Header profile menu uses client-side `router.push` (not `window.location.href`) for Profile/Settings — avoids full page reloads
- `/profile` page: account info (name, email, store ID, member since) + sign out

## Phase 20.5 — Enterprise Offline Architecture

### Architecture
- **Dexie.js** wraps IndexedDB with a Promise-based API (shim in `node_modules/dexie/`)
- **Offline Manager** (`src/shared/offline/manager.ts`) — intercepts all repository data access. Routes reads to Supabase (online) or IndexedDB (offline). Routes writes to Supabase+cache (online) or IndexedDB+queue (offline).
- **Sync Service** (`src/shared/offline/sync-service.ts`) — reads pending queue, pushes to Supabase, retries with exponential backoff, resolves conflicts (server-authoritative), invalidates TanStack Query cache after sync.
- **Connectivity Detector** (`src/shared/offline/connectivity.ts`) — singleton, listens to `online`/`offline` events, notifies subscribers.
- **Pending Queue** — stored in IndexedDB (`pending_operations` table). Each operation: id, entity, entityId, operationType, payload, status, retryCount, errorMessage.
- **Dashboard Cache** — last-known dashboard summary cached in IndexedDB, served when offline.

### Modified Files (9 repositories)
All repositories now import `offlineManager` from `@/shared/offline` instead of `createBrowserSupabase`:
- `product-repo.ts` — delegates list/getById/insert/update/delete/archive/skuExists/findBySku/findByBarcode/findByQrCode/hasCurrentStock
- `category-repo.ts` — delegates list/getById/insert/update/delete/countProducts
- `supplier-repo.ts` — delegates list/getById/insert/update/delete/findByName/countProducts
- `inventory-repo.ts` — delegates list/getByProductId
- `stock-in-repo.ts` — delegates list/getById/recordMovement (via executeStockMovement)
- `stock-out-repo.ts` — delegates list/getById/getProductStock/recordMovement (via executeStockMovement)
- `transactions-repo.ts` — delegates list/getById/generateReference
- `dashboard-repo.ts` — checks connectivity for each method, falls back to IndexedDB cache
- `scanner-repo.ts` — delegates findByBarcodeOrQr/findBySku

### New Files
- `src/shared/offline/types.ts` — PendingOperation, SyncMetadata, DashboardCache, SyncResult types
- `src/shared/offline/connectivity.ts` — ConnectivityDetector singleton
- `src/shared/offline/manager.ts` — Offline Manager (all entity operations, online/offline routing)
- `src/shared/offline/sync-service.ts` — Sync Service (queue processing, retry, conflict resolution)
- `src/shared/offline/index.ts` — barrel export
- `src/shared/lib/database.ts` — Dexie database schema (products, categories, suppliers, inventory, transactions, pending_operations, sync_metadata, dashboard_cache)
- `src/shared/hooks/useOnlineStatus.ts` — React hook for connectivity state
- `src/shared/ui/OfflineIndicator.tsx` — amber toast shown when offline
- `node_modules/dexie/` — local Dexie.js shim (native IndexedDB wrapper)

### Modified Files (other)
- `src/app/(app)/layout.tsx` — added OfflineIndicator + sync event listener (invalidates TanStack Query cache on `offline-sync-complete`)
- `src/features/categories/__tests__/category-repo.test.ts` — mocks offlineManager instead of Supabase
- `src/features/suppliers/__tests__/supplier-repo.test.ts` — mocks offlineManager instead of Supabase

### Data Flow
```
ONLINE:  UI → Hook → Service → Repository → OfflineManager → Supabase + IndexedDB cache
OFFLINE: UI → Hook → Service → Repository → OfflineManager → IndexedDB + pending queue
SYNC:    SyncService → reads queue → pushes to Supabase → updates IndexedDB → invalidates cache → UI refreshes
```

### Conflict Resolution
- Supabase is authoritative (server wins)
- Single owner, single device — conflicts are rare
- If server has newer data, local changes are discarded during sync

### Pending Operations Queue
Fields: id, entity, entityId, operationType (create/update/delete/stock_movement), payload, status (pending/syncing/completed/failed/cancelled), createdAt, retryCount, lastAttemptAt, errorMessage

### Sync Behavior
- Automatic sync when browser goes online (1s delay for connection stabilization)
- Exponential backoff: 1s → 2s → 4s → 8s → 16s → 30s (max)
- Max 5 retries per operation
- Completed operations cleared after sync

### Verification
- TSC clean (zero errors)
- Build clean (webpack)
- 37 test files / 249 tests pass
- UI unchanged — offline support is invisible to components/hooks/services

## Next Phase
- No pending phases — Offline Architecture complete (Phase 20.5)
- Ongoing: Playwright E2E tests when npm available
- Ongoing: @rolldown/binding-darwin-x64 cleanup when npm available

## Deferred Work
- E2E tests with Playwright (blocked — npm unavailable to install)
- @rolldown/binding-darwin-x64 move to devDependencies (blocked — npm unavailable)
- Install `dexie` properly via npm (currently using local shim in node_modules/dexie/)
