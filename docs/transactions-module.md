# Transactions Module (Transaction History & Activity Log)

## Architecture

4-layer pattern, read-only reader over the shared immutable journal:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

Writers are **Stock In** and **Stock Out** services (unchanged entry points). The
transactions module is the unified **reader** of `inventory_transactions`.

## Core Principle

**Inventory quantity is the RESULT. Transactions are the HISTORY.**

Nothing changes inventory directly — every movement flows through a transaction.
Transactions are immutable (no UPDATE/DELETE RLS policies). Corrections are new
transactions (adjustment/return/damage), never edits.

## Database Model (Migration 015)

`inventory_transactions` was enriched with:

| Column | Purpose |
|---|---|
| `inventory_before` / `inventory_after` | Running balance per movement |
| `status` | Default `'completed'`; CHECK `('completed','pending','cancelled','void')` |
| `updated_at` | Immutability future-proofing (set once) |
| `category_id` / `category_name` | Snapshots for top-level filter/search that survive product deletion |
| `transaction_type` enum | Extended with `ADJUSTMENT`, `TRANSFER`, `RETURN`, `DAMAGE` (future-ready) |
| 6 sequences + `generate_transaction_reference(type)` | Atomic human-readable refs: `STKIN-000001`, `STKOUT-000001`, `ADJ-000001`, `TRF-000001`, `RET-000001`, `DAM-000001` |

`generate_transaction_reference` is `SECURITY DEFINER` (runs as owner, can't be
forged by the client), uses `nextval()` (concurrency-safe — never `count+1`),
and only fills **blank** references (owner-typed refs like `SALE-001` are kept).

Historical rows keep NULL `inventory_before`/`inventory_after` (unknowable).
Only new transactions record them.

## Stock In / Stock Out Write Flow (now records Phase 12 fields)

```
validate → snapshot(product name/sku/category) → read qty (BEFORE)
  → generate reference if blank → insert transaction(before, after=before±qty, status='completed', category snapshot)
  → update inventory (=AFTER) → invalidate query cache → dashboard realtime refresh
```

`inventory_after` is computed deterministically (`before ± quantity`) and written
once with the transaction — the journal entry is never updated afterwards, keeping
transactions immutable while matching the phase's "Create Transaction → Update Inventory" flow.

## Unified Read Module

### Repo (`repositories/transactions-repo.ts`)
- `list(storeId, filters)` — server-side pagination via `.range()` + exact count;
  ordering whitelist maps sort → indexed column.
- `getById(id)` — full detail with `products(name, sku)` / `suppliers(name)` embeds.
- `generateReference(type)` — calls the DB function via `supabase.rpc`.

Search filters **top-level snapshot columns** only (the Phase 11 PostgREST lesson):
`product_name`, `product_sku`, `reference`, `category_name`, `customer_name`.
Supplier-name search uses a two-step `suppliers` lookup → `supplier_id.in.(...)`.

### Filters (list page)
Search, Category (snapshot `category_id`), Supplier (top-level `supplier_id`),
Type, Status, Date range (`created_at`), Sort (newest/oldest/product/qty/type/date).

### Activity Timeline
Chronological feed with typed icons and signed quantities (`+50` / `-5`),
links through to each immutable detail record.

## Dashboard Connection
- Dashboard `RecentActivity` now shows references and links to `/transactions`.
- Quick Actions includes **Transaction History**.
- Realtime (`useDashboardRealtime`) already invalidates the dashboard when a
  transaction row changes — no extra wiring needed.

## Routing
- `/transactions` — list + filters + pagination + timeline
- `/transactions/[id]` — immutable detail record

## Testing
- `src/features/transactions/__tests__/schema.test.ts` — 8 filter-schema tests.
- Live DB verification (service role, store `b272d073`): list/search/category/
  supplier/type/status filters, reference generation, before/after recording,
  category snapshot, inventory update, cleanup — **14/14 PASS**.

## Definition of Done (all met)
- Every Stock In/Out creates an immutable transaction with before/after/status/reference ✓
- Human-readable unique references ✓
- History list + detail + filters + search + pagination + timeline ✓
- Deleted-product history visible (snapshot fallback) ✓
- Dashboard auto-updates ✓
- Repository pattern + service layer respected; no duplicated business logic ✓
- tsc clean, 0 new eslint errors, 111/111 tests, `next build` green ✓
