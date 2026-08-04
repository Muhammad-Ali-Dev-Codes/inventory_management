# Development Rules

## Inventory Management System

---

## 1. Core Philosophy

```
Understand → Analyze → Plan → Design → Implement → Test → Debug → Review
```

Never skip steps. Never prioritize speed over understanding.

## 2. No Vibe Coding

- Every line of code must be understood
- No blind copy-paste
- No "it works but I don't know why"
- Every dependency explained before installation
- Every configuration explained before changing

## 3. File & Folder Discipline

- Every file has ONE responsibility
- Every folder has ONE responsibility
- Max 3 levels deep in feature folders
- No file longer than 200 lines (refactor when exceeded)
- No function longer than 30 lines (refactor when exceeded)
- Co-locate tests with code (`__tests__/` inside each feature)

## 4. Coding Standards

### TypeScript
- Strict mode enabled
- No `any` — use `unknown` if type is truly unknown
- Prefer `type` over `interface` for internal types
- Use `interface` only for public APIs
- Make illegal states unrepresentable with types

### React
- Server Components by default
- `'use client'` only when interactivity is needed (state, effects, events)
- No `useEffect` for data fetching (use TanStack Query)
- No prop drilling beyond 3 levels (use composition, not context)
- Components are functions, not classes

### Forms
- React Hook Form for form state
- Zod for validation schemas
- Zod schemas are the single source of truth for types
- Never duplicate validation logic

### Data Access
- Never call Supabase directly from components
- Repository layer abstracts all database queries
- Service layer orchestrates business logic
- TanStack Query manages caching and refetching

## 5. Business Logic Rules

| Rule | Where Enforced |
|---|---|
| Stock ≥ 0 always | Database trigger + service check |
| SKU uniqueness | Database unique constraint |
| Low stock alert (≤ 5) | Service function (checked after mutations) |
| Product deletion | Not allowed — only mark as discontinued |
| Transaction immutability | Never delete or update transactions |

## 6. Git Discipline

- Small, focused commits (one logical change)
- Descriptive commit messages: `"Add product creation form"`
- No commits with broken code
- One main branch (single developer)
- Feature branches for complex work

## 7. Testing Philosophy

- Unit tests for pure functions and services
- Component tests for UI behavior (React Testing Library)
- No testing of implementation details
- Colocate tests with source code
- Install testing infrastructure in Phase 1, write tests from Phase 2+

## 8. Security Rules

- Service Role Key never reaches the browser
- RLS policies on every table
- Zod validation on every input
- No SQL injection (Supabase SDK parameterizes queries)
- Environment variables for all secrets
