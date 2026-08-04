# Product Requirements Document

## Inventory Management System

---

## 1. Problem Statement

A store owner needs to track products coming in and going out. Using a notebook or spreadsheet leads to:
- Forgotten updates
- Conflicting data between employees
- Accidental overselling
- No visibility into low stock
- No audit trail

## 2. Solution

A single-page web application where the owner can:
- Record products arriving from suppliers (Stock In)
- Record products sold to customers (Stock Out)
- Scan barcodes instead of typing
- View current stock levels at a glance
- Get alerted when stock is running low

## 3. Actor

**Owner** — single user. No roles, no permissions system.

## 4. Business Entities

| Entity | Description |
|---|---|
| Supplier | Company or individual supplying products |
| Category | Grouping for products (Beverages, Snacks, Dairy) |
| Product | Item sold in the store |
| Inventory | Current stock level of each product |
| Inventory Transaction | Record of every stock movement (in/out/adjustment) |

### 4.1 Product Definition

| Field | Type | Required | Notes |
|---|---|---|---|
| SKU | String | Yes | Unique product code (e.g., "PEP001") |
| Name | String | Yes | Display name (e.g., "Pepsi 500ml") |
| Price | Number | Yes | Selling price per unit |
| Barcode | String | No | Scanner code (may match SKU) |
| Category | UUID (FK) | Yes | Links to categories table |
| Supplier | UUID (FK) | Yes | Links to suppliers table |

**Not included:** image, description, reorder level.

## 5. Product Lifecycle

```
Product Created (exists in system, no stock)
        │
        ▼
   Active Stock
   ├── Stock In  → quantity increases (supplier delivery)
   ├── Stock Out → quantity decreases (customer purchase)
   └── Adjustment → quantity changes (damage, loss, expiry)
        │
        ▼
   Discontinued (owner marks, no longer sold)
```

No physical deletion — data integrity matters.

## 6. Core Business Rules

| Rule | Enforcement |
|---|---|
| Stock cannot go negative | Database trigger (last-resort) + service check (UX) |
| No per-product min/max limits | Business decision |
| Low stock threshold | Global: alert when stock ≤ 5 units |
| Barcode is optional | Products can exist without barcodes |
| SKU must be unique | Database constraint |

## 7. Core Features

- Authentication (email/password)
- Dashboard (overview, low stock count, recent transactions)
- Product Management (CRUD)
- Category Management (CRUD)
- Supplier Management (CRUD)
- Stock In (select product, enter quantity, select supplier)
- Stock Out (scan/search product, enter quantity)
- Barcode/QR Scanner
- Transaction History (filterable audit trail)
- Low Stock Alerts (global ≤ 5 threshold)
- Search & Filtering

## 8. Screens

| # | Screen | Purpose |
|---|---|---|
| 1 | Login | Email/password authentication |
| 2 | Dashboard | Overview: total products, low stock, recent activity |
| 3 | Products → List | All products with search and filter |
| 4 | Products → Create | New product form |
| 5 | Products → Detail | Single product info + transaction history |
| 6 | Products → Edit | Edit product fields |
| 7 | Stock In | Select product → enter quantity → supplier → confirm |
| 8 | Stock Out | Select/scan product → enter quantity → confirm |
| 9 | Transaction History | All movements with date, type, quantity, reason |
| 10 | Categories → List | Manage categories |
| 11 | Categories → Create | Add category |
| 12 | Suppliers → List | Manage suppliers |
| 13 | Suppliers → Create | Add supplier |

## 9. Future Expansion (Not in Scope)

- Customers
- Orders / Sales
- Employees with roles
- Multiple branches (multi-store)
- Reports & Analytics
- Sales history dashboard
