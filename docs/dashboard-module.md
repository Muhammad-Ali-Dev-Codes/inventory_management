# Dashboard Module (Business Analytics)

## Architecture

4-layer pattern:

```
Pages → Components → Hooks (TanStack Query) → Services → Repository → Supabase
```

The dashboard is a **read-only aggregation** module — it runs 12 parallel repository queries (via `Promise.all`) and combines them in the service layer. Charts are lazy-loaded client components (`next/dynamic`, `ssr: false`).

## What This Module Does

Single screen shown after login with real-time business KPIs, inventory value, stock alerts, recent activity, and charts.

## Key Decisions

| Decision | Rationale |
|---|---|
| Time metrics on `created_at`, not `transaction_date` | Transaction date is user-editable and can be backdated; `created_at` reflects when the record was actually written |
| Default range = last 30 days | `subDays(now, DEFAULT_DATE_RANGE_DAYS - 1)` → 30 inclusive buckets |
| `Promise.all` of 12 repo calls | Single service call returns one object; parallelism keeps latency down |
| `recharts` (v3.10.1) | Installed dependency; charts are `ssr: false` |
| Realtime via `useDashboardRealtime` | `postgres_changes` subscription on products/categories/suppliers/inventory/inventory_transactions invalidates dashboard keys instantly (requires migration 014) |
| Charts keyed off the selected store | Charts are not store-relative; they use the owner's store_id (all data is single-owner) |

## KPI Definitions

| KPI | Source | Meaning |
|---|---|---|
| total_products | `countProducts(filters)` | Active products matching current status/category/supplier/search filters |
| count_categories | `countActiveCategories(filters)` | Categories with `status='active'`, category filter applied |
| count_suppliers | `countActiveSuppliers(filters)` | Suppliers with `status='active'`, supplier filter applied |
| total_inventory | `getInventoryRows(filters)` → sum | Total units across all inventory rows (respects filters) |
| total_inventory_value | purchase value | Σ (quantity × purchase_price) |
| total_selling_value | selling value | Σ (quantity × selling_price) |
| profit_potential | selling − purchase | Gross margin on current stock |
| stock_in_count / stock_out_count (today) | `getTodayTransactions(type)` | Transactions created today (unfiltered by category/supplier) |

Stock alert semantics (computed in service, `classifyStockLevels`):

| Status | Condition |
|---|---|
| `out_of_stock` | active product with `quantity <= 0` |
| `low_stock` | active product with `0 < quantity <= min_stock` |
| `in_stock` | active product with `quantity > min_stock` |
| `archived` | product status = archived (excluded from alerts) |

## Business Logic (Service Layer)

`dashboardService.getDashboard()` runs 12 repo calls in parallel and returns a single object:

1. `countProducts(storeId, filters)` — product count
2. `countActiveCategories(storeId, filters)` — active categories
3. `countActiveSuppliers(storeId, filters)` — active suppliers
4. `getInventoryRows(storeId, filters)` — inventory with embedded product/category/supplier
5. `getTodayTransactions(storeId, 'STOCK_IN')` — today's stock-ins
6. `getTodayTransactions(storeId, 'STOCK_OUT')` — today's stock-outs
7. `getRecentTransactions(storeId, limit)` — latest N (any type)
8. `getLowStock(storeId, limit)` — active products with `quantity <= min_stock` (uses inventory two-step)
9. `getTransactionsByDate(storeId, from, to)` — for charts
10. `getProductOptions(storeId)` — for charts (products embed category/supplier)
11. `getCategoryOptions(storeId)` / `getSupplierOptions(storeId)` — chart group keys

Then pure functions from `utils/aggregate.ts` compute the chart series:

- `computeInventorySummary(rows)` — total quantity + purchase/selling values + profit potential
- `computeTodayStats(rows)` — today's stock-in / stock-out counts
- `buildStockInOutSeries(rows, from, to, bucket)` — dual-bar of in vs out per day with net
- `buildNetMovement(rows, from, to, bucket)` — line of (in − out)
- `buildTransactionSeries(rows, from, to, bucket)` — daily/weekly/monthly counts
- `groupByCategory(rows) / groupBySupplier(rows)` — donut of quantity by group
- `countByStatus(rows)` — donut of product counts by status

## Chart Series

| Chart | Type | Bucketing |
|---|---|---|
| Stock In vs Out | Bar (grouped) | day (default), week, month |
| Inventory Movement | Line (net) | day/week/month |
| Transactions | Bar/Line counts | day/week/month |
| Categories | Donut | Σ quantity per category |
| Suppliers | Donut | Σ quantity per supplier |
| Product Status | Donut | count per status |

Zero-filling: `buildSeries` iterates every bucket in range so missing days render as `0` instead of gaps. All buckets use the owner's local timezone.

## Hooks

| Hook | Purpose |
|---|---|
| `useDashboard(filters, search)` | Main query — fetches the whole dashboard object; `enabled: !!storeId`; `staleTime: 30_000` |
| `useDashboardOptions()` | Categories/suppliers for the filter selects (reuses `useCategories`/`useSuppliers`) |
| `useDashboardRealtime(storeId)` | `postgres_changes` subscription on 5 tables; `queryClient.invalidateQueries(dashboardKeys.all())` on any change |

Search in `useDashboard` is `useDeferredValue`-debounced and applied to product filtering only (it does not filter today-stats or charts).

## Repository Notes

- `getInventoryRows` embeds `products!inner(...categories!inner, suppliers!inner)` and filters on **embedded** columns via `.eq("products.status", ...)` etc. `inventory` has **no** `store_id` column — RLS scopes it through products; the `storeId` first-param is kept for convention.
- `getTransactionsByDate` embeds `products(id, category_id, supplier_id)` (left join) and filters embedded only when a category/supplier filter is selected — so orphan rows (deleted product, snapshots intact) still appear in charts.
- All queries verified against the live DB (data store `b272d073-...`): 3 inventory rows, 9 transactions in range, 2 today, product options 2.

## File Structure

```
features/dashboard/
├── components/
│   ├── DashboardFilters.tsx       — date range + category/supplier + status selects
│   ├── OverviewCards.tsx          — KPI cards grid
│   ├── InventorySummary.tsx       — values + profit potential
│   ├── RecentActivity.tsx         — latest transactions feed
│   ├── LowStockWidget.tsx         — low/out-of-stock alerts
│   ├── QuickActions.tsx           — Stock In / Stock Out / New Product links
│   ├── ChartsSection.tsx          — groups the chart components (lazy-loaded)
│   └── charts/
│       ├── ChartCard.tsx          — card shell with title/subtitle
│       ├── BarChart.tsx           — generic `T` grouped bar
│       ├── LineChart.tsx          — generic `T` line
│       ├── DonutChart.tsx         — pie/donut with legend
│       └── index.ts
├── hooks/
│   ├── useDashboard.ts
│   ├── useDashboardOptions.ts
│   └── useDashboardRealtime.ts
├── services/dashboard-service.ts
├── repositories/dashboard-repo.ts
├── utils/
│   ├── aggregate.ts               — pure math + series builders (unit-tested)
│   └── format.ts                  — currency/date/number formatters
├── types/index.ts
├── constants/index.ts             — CHART_COLORS, dashboardKeys, DEFAULT_FILTERS, DEFAULT_DATE_RANGE_DAYS
├── __tests__/aggregate.test.ts    — 13 unit tests
└── index.ts

app/(app)/dashboard/
├── page.tsx                       — server auth check → <DashboardClient />
└── dashboard-client.tsx           — filters, skeletons, error state, dynamic ChartsSection
```

## Tests

`src/features/dashboard/__tests__/aggregate.test.ts` — 13 tests covering `computeInventorySummary`, `classifyStockLevels`, `computeTodayStats`, all four series builders, `groupByCategory/Supplier`, `countByStatus`. Timezone-agnostic (uses local-midnight dates).

## Realtime Requirement

`useDashboardRealtime` requires `docs/migrations/014_enable_realtime.sql` to be applied (adds the 5 tables to the `supabase_realtime` publication). Without it the dashboard still works — it falls back to the 30s staleTime refresh.
