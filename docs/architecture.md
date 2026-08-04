# Architecture Document

## Inventory Management System

---

## 1. Architecture Style

**Feature-Based Layered Architecture**

```
Presentation Layer (Server/Client Components)
        ↓
Business Logic Layer (Services, Hooks, Zod)
        ↓
Repository Layer (Supabase SDK queries)
        ↓
Supabase Layer (PostgREST + RLS Policies)
        ↓
PostgreSQL (Constraints, Triggers, Views)
```

### Layer Rules

- Each layer only talks to the layer directly below it
- Presentation NEVER imports from Supabase directly
- Business Logic NEVER imports UI components
- Repository NEVER contains business rules

## 2. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js (App Router) | SSR, routing, Server Components, Server Actions |
| UI Library | React 19 | Component-based UI |
| Language | TypeScript | Static types, compile-time safety |
| Styling | Tailwind CSS v4 | Utility-first, design tokens |
| Forms | React Hook Form | Performant form state management |
| Validation | Zod | Schema validation + TypeScript types |
| Server State | TanStack Query | Caching, background refetching |
| Icons | Lucide React | Tree-shakeable SVG icons |
| Scanner | html5-qrcode (DEFERRED) | Barcode/QR camera scanning — implement in later phase |
| Backend | Supabase | PostgreSQL, Auth, PostgREST API |
| Database | PostgreSQL | ACID, constraints, triggers |
| Deployment | Vercel | Zero-config Next.js hosting |

## 3. Business Logic Strategy (Hybrid)

| Rule Type | Location | Example |
|---|---|---|
| Validation | Zod schemas (shared) | "Name is required", "Price must be positive" |
| Data Integrity | PostgreSQL constraints/triggers | "Stock cannot be negative" |
| Orchestration | Service functions | "Process stock out = validate → check → create transaction → update inventory" |
| Complex Logic | Future: Edge Functions | Not needed in current scope |

## 4. Data Flow

### Read Flow
```
User visits page
  → Server Component
      → calls Service function
          → calls Repository function
              → Supabase SDK (PostgREST)
                  → RLS policy check
                      → PostgreSQL query
                          → Data returns through layers
                              → Server Component renders HTML
                                  → Browser displays page
```

### Write Flow (Stock In/Out)
```
User submits form (Client Component)
  → Server Action (runs on server)
      → Zod validates input
          → Service orchestrates
              → Repository creates transaction
                  → Supabase SDK
                      → PostgreSQL (constraints checked, triggers fire)
                          → Success/Error returns
                              → TanStack Query invalidates cache
                                  → UI updates
```

## 5. Supabase Integration

| Component | Key Used | Where |
|---|---|---|
| Server Components | Service Role Key | Server-side only, full DB access |
| Client Components | Anon Key | Browser, limited by RLS |
| Middleware | Anon Key | Auth session management |

**Security Rule:** Service Role Key must NEVER be exposed to the browser (no `NEXT_PUBLIC_` prefix).

## 6. Folder Structure

```
inventory-management/
├── .env.local                    ← Local env vars (gitignored)
├── .env.example                  ← Template for env vars
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── package.json
├── public/                       ← Static assets
└── src/
    ├── app/                      ← Next.js App Router
    │   ├── layout.tsx            ← Root layout
    │   ├── page.tsx              ← Dashboard
    │   ├── login/page.tsx
    │   ├── products/
    │   ├── suppliers/
    │   ├── categories/
    │   └── inventory/
    ├── features/                 ← Domain modules
    │   ├── products/
    │   ├── suppliers/
    │   ├── categories/
    │   ├── inventory/
    │   ├── auth/
    │   └── dashboard/
    ├── shared/                   ← Reusable infrastructure
    │   ├── components/
    │   ├── hooks/
    │   ├── services/
    │   ├── lib/
    │   ├── types/
    │   └── utils/
    └── middleware.ts             ← Auth redirect
```

### Feature Module Structure

```
features/products/
├── components/      ← Product-specific components
├── hooks/           ← TanStack Query hooks (useProducts, useProduct)
├── services/        ← Business logic (productService)
├── repositories/    ← Data access (productRepository)
├── schemas/         ← Zod validation schemas
├── types/           ← Feature-specific types
├── index.ts         ← Barrel export
└── __tests__/       ← Colocated tests
```

### Folder Communication Rules

- Features can import from `shared/` freely
- Features import from other features ONLY via their `index.ts` barrel export
- `shared/` never imports from `features/`
- `app/` only imports from `features/` and `shared/`

## 7. Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Folders | lowercase-with-hyphens | `stock-in/`, `product-form/` |
| Components | PascalCase | `ProductForm.tsx` |
| Hooks | camelCase with `use` | `useProducts.ts` |
| Services | camelCase | `productService.ts` |
| Repositories | camelCase | `productRepository.ts` |
| Functions | camelCase | `processStockIn()` |
| Types | PascalCase | `Product`, `CreateProductDTO` |
| Constants | UPPER_SNAKE_CASE | `LOW_STOCK_THRESHOLD` |
