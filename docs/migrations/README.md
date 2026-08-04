# Database Migrations

Canonical SQL migrations for the inventory management system. All files are **idempotent** where possible (`IF NOT EXISTS`, `DROP … IF EXISTS`).

## Fresh install (new Supabase project)

1. Create a Supabase project and copy the **database connection string** (Settings → Database → URI).
2. Run migrations in order:

```bash
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres" \
  npm run db:migrate
```

Dry-run (lists order, no SQL):

```bash
npm run db:migrate -- --dry-run
```

### Canonical order

| # | File | Purpose |
|---|------|---------|
| 001 | `001_create_profiles_and_stores.sql` | Auth profiles + stores |
| 002 | `002_create_business_tables.sql` | Legacy baseline (categories, suppliers, products) |
| 003–007 | `003` … `007` | Normalized entity + inventory + transactions |
| 008 | `008_create_triggers.sql` | `updated_at` triggers, auto inventory row |
| 010–012 | Stock in/out fields + history preservation |
| 013 | Search indexes (pg_trgm) |
| 014 | Realtime publication |
| 015 | Transaction history snapshots + reference sequences |
| 016 | **`record_stock_movement` RPC** (row locking) |
| 017 | Schema reconciliation (both lineages converge) |
| 018 | `get_dashboard_summary` RPC |
| 019 | Audit remediation indexes + trigger backfill |

### Optional / situational

| File | When to run |
|------|-------------|
| `002_backfill_existing_users.sql` | Existing auth users missing profiles/stores |
| `009_verify_schema.sql` | Manual verification queries (read-only) |

## Upgrading an existing database

If your DB was created from the `002` lineage plus manual ALTERs, run only migrations **not yet applied**, starting from `010` or `017` (reconciliation) as appropriate. Migration `017_schema_reconciliation.sql` is safe to re-run.

## RLS & writes

After migration 016:

- Direct `INSERT`/`UPDATE` on `inventory` and `inventory_transactions` is **revoked** for `authenticated`.
- All stock changes go through `record_stock_movement` (SECURITY DEFINER).

## Regenerating TypeScript types

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_REF > src/shared/types/database.ts
```

Then replace `as any` casts in repositories with generated `Database` types.
