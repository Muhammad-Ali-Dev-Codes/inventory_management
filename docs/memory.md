# Session Memory

## Inventory Management System

---

## Project State

| Item | Status |
|---|---|
| Phase 0 (Foundation) | ✅ Complete |
| Phase 0.5 (Requirements) | ✅ Complete |
| Phase 0 (Foundation) | ✅ Complete |
| Phase 0.5 (Requirements) | ✅ Complete |
| Phase 1 (Scaffolding) | ✅ Complete |
| Phase 2 (Auth) | ✅ Complete |
| Phase 2.5 (Design) | ✅ Complete |
| Shared UI Components | ❌ Pending (Phase 3+)
| Supabase connected | ✅ Done |

---

## Business Decisions

| Decision | Value |
|---|---|
| User | Owner only (single user, no roles) |
| Product fields | `{sku, name, price, barcode, category_id, supplier_id}` |
| No image, no description | Confirmed |
| Product lifecycle | Created → Stock In / Stock Out / Adjustment → Discontinued |
| Negative stock | Forbidden (DB trigger + service check) |
| Per-product min/max | Not used |
| Low stock threshold | Global: ≤ 5 units |
| Barcode | Optional on product |
| Deletion | No physical deletion. Products can be marked discontinued. |

---

## Architecture Decisions

| Decision | Value |
|---|---|
| Architecture | Feature-based layered |
| Folder structure | Feature-colocated + shared module |
| Business logic | Hybrid (Zod validation + DB constraints + service orchestration) |
| Database design | Normalized (3NF) with materialized views as escape hatch |
| Multi-store preparation | `store_id` on all tables (nullable, UUID) |
| Server Actions | Primary write mechanism (not API routes) |
| Server Components | Default (Client Components only when interactivity needed) |

---

## Technology Decisions

| Category | Choice | Reason |
|---|---|---|
| Framework | Next.js (App Router) | SSR, Server Components, Server Actions |
| Language | TypeScript | Non-negotiable |
| Styling | Tailwind v4 | Utility-first |
| Forms | React Hook Form | Minimal re-renders |
| Validation | Zod | Single source of truth (schema + types) |
| Server state | TanStack Query | Caching, mutations, optimistic updates |
| Icons | Lucide React | Tree-shakeable |
| Barcode scanner | html5-qrcode (DEFERRED) | Deferred — implement later |
| Backend | Supabase | PostgreSQL + Auth + API |
| Database | PostgreSQL | ACID, constraints, FKs |
| Deployment | Vercel | Zero-config |
| Testing | Vitest + RTL | Install in Phase 1 |

---

## Decisions NOT Yet Made

| Question | Status |
|---|---|
| Exact barcode scanner library | Deferred (scanner code removed; implement later) |
| Tailwind CSS v4 theme customization | Phase 1 config step |
| Supabase RLS policy design | Phase 2 (auth) |

---

## Screens (13 Total)

| # | Screen | Phase |
|---|---|---|
| 1 | Login | Phase 2 |
| 2 | Dashboard | Phase 7 |
| 3 | Products → List | Phase 5 |
| 4 | Products → Create | Phase 5 |
| 5 | Products → Detail | Phase 5 |
| 6 | Products → Edit | Phase 5 |
| 7 | Stock In | Phase 6 |
| 8 | Stock Out | Phase 6 |
| 9 | Transaction History | Phase 6 |
| 10 | Categories → List | Phase 3 |
| 11 | Categories → Create | Phase 3 |
| 12 | Suppliers → List | Phase 4 |
| 13 | Suppliers → Create | Phase 4 |

---

## Rejected / Deferred

| Item | Reason |
|---|---|
| Redux / Zustand | TanStack Query handles server state. Not needed. |
| Framer Motion | Not critical for inventory app. Maybe later. |
| Product image | Owner knows products. Added complexity not justified. |
| Product description | Not needed for single store owner. |
| API routes | Server Actions replace them. |
| Separate backend server | Supabase + Server Actions sufficient. |

---

## Teaching Notes

- Every concept explained in 5 levels (Playgroup → Senior Engineer)
- Never skip architecture, planning, or review
- Never install dependencies without explanation
- Never generate business logic in Phase 1
- Documentation accompanies every phase
