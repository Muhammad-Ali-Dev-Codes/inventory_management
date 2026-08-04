#!/usr/bin/env node
/**
 * Applies docs/migrations/*.sql in canonical order via psql.
 *
 * Usage:
 *   DATABASE_URL=postgresql://... npm run db:migrate
 *   npm run db:migrate -- --dry-run
 *
 * Requires: psql on PATH (ships with PostgreSQL / Supabase CLI).
 */

import { readdir, readFile } from "node:fs/promises"
import { spawnSync } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const migrationsDir = path.resolve(__dirname, "../docs/migrations")

/** Fresh-install order. 002_backfill and 009_verify are optional / non-destructive. */
const CANONICAL_ORDER = [
  "001_create_profiles_and_stores.sql",
  "002_create_business_tables.sql",
  "003_create_categories.sql",
  "004_create_suppliers.sql",
  "005_create_products.sql",
  "006_create_inventory.sql",
  "007_create_inventory_transactions.sql",
  "008_create_triggers.sql",
  "010_add_stock_in_fields.sql",
  "011_add_stock_out_fields.sql",
  "012_preserve_transaction_history.sql",
  "013_search_performance.sql",
  "014_enable_realtime.sql",
  "015_transaction_history.sql",
  "016_stock_movement_rpc.sql",
  "017_schema_reconciliation.sql",
  "018_dashboard_summary_rpc.sql",
  "019_audit_remediation.sql",
]

const dryRun = process.argv.includes("--dry-run")
const databaseUrl = process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL

async function listAvailable() {
  const files = await readdir(migrationsDir)
  return files.filter((f) => f.endsWith(".sql")).sort()
}

function applyMigration(file, sql) {
  if (dryRun) {
    console.log(`  [dry-run] would apply ${file}`)
    return true
  }

  const result = spawnSync("psql", [databaseUrl, "-v", "ON_ERROR_STOP=1", "-f", "-"], {
    input: sql,
    encoding: "utf8",
  })

  if (result.status !== 0) {
    console.error(result.stderr || result.stdout)
    return false
  }
  return true
}

async function main() {
  const available = await listAvailable()
  const missing = CANONICAL_ORDER.filter((f) => !available.includes(f))

  if (missing.length > 0) {
    console.error("Missing migration files:", missing.join(", "))
    process.exit(1)
  }

  console.log(`Migrations (${CANONICAL_ORDER.length}) in canonical order:`)
  for (const file of CANONICAL_ORDER) {
    console.log(`  • ${file}`)
  }

  if (dryRun) {
    console.log("\nDry run complete — no SQL executed.")
    return
  }

  if (!databaseUrl) {
    console.error(
      "\nSet DATABASE_URL (or SUPABASE_DB_URL) to apply migrations.\n" +
        "Example: DATABASE_URL=postgresql://postgres:pass@db.x.supabase.co:5432/postgres npm run db:migrate",
    )
    process.exit(1)
  }

  console.log("\nApplying migrations…")
  for (const file of CANONICAL_ORDER) {
    const fullPath = path.join(migrationsDir, file)
    const sql = await readFile(fullPath, "utf8")
    process.stdout.write(`  ${file} … `)
    const ok = applyMigration(file, sql)
    if (!ok) {
      console.log("FAILED")
      process.exit(1)
    }
    console.log("ok")
  }

  console.log("\nAll migrations applied successfully.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
