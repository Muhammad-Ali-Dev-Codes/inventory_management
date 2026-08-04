# Inventory Management System

Single-store inventory ERP built with **Next.js 16**, **Supabase**, **TanStack Query**, and **TypeScript**. Tracks suppliers, products, stock in/out, and an immutable transaction audit trail.

## Quick start

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project

### 1. Clone and install

```bash
git clone <repo-url> inventory-management
cd inventory-management
npm ci
```

### 2. Environment

Copy the example env and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon/public key |

### 3. Database

Apply migrations in canonical order (requires `psql`):

```bash
DATABASE_URL="postgresql://postgres.[ref]:[password]@...supabase.com:6543/postgres" \
  npm run db:migrate
```

See [`docs/migrations/README.md`](docs/migrations/README.md) for the full migration guide.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), register an account, and start with **Suppliers → Categories → Products → Stock In**.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm test` | Vitest unit/integration tests |
| `npm run db:migrate` | Apply SQL migrations via `psql` |

## Architecture

Four-layer feature modules:

```
Page → Component → Hook → Service → Repository → Supabase (RLS)
```

Each domain lives under `src/features/{entity}/`. Shared UI is in `src/shared/ui/`.

Key docs:

- [`AGENTS.md`](AGENTS.md) — living project context
- [`docs/MASTER_PROMPT.md`](docs/MASTER_PROMPT.md) — engineering contract
- [`docs/AUDIT_REMEDIATION.md`](docs/AUDIT_REMEDIATION.md) — path to production-grade score
- [`docs/architecture.md`](docs/architecture.md) — system design

## Health check

```
GET /api/health
→ { "status": "ok", "version": "0.1.0", "timestamp": "...", "uptime": 123 }
```

## License

Private — all rights reserved.
