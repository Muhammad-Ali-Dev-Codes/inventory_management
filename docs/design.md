# Design Document

## Inventory Management System

---

## 1. Design Philosophy

**Utility-first with Tailwind CSS v4.**
- No custom CSS files (except `globals.css` for Tailwind import + theme variables)
- All styling done inline with Tailwind classes
- Repeated patterns extracted into components (Button, Input, Card, Modal)
- Every component is designed for clarity, consistency, and speed

## 2. Design Language

### Color Palette

| Role | Token | Hex | Usage |
|---|---|---|---|
| Primary | Blue-600 | `#2563eb` | Buttons, links, active states, primary actions |
| Primary hover | Blue-700 | `#1d4ed8` | Button hover |
| Primary light | Blue-50 | `#eff6ff` | Selected rows, active nav items |
| Secondary | Slate-600 | `#475569` | Secondary text, secondary buttons |
| Accent | Indigo-500 | `#6366f1` | Highlights, decorative elements |
| Success | Emerald-600 | `#059669` | In stock, completed, positive |
| Success bg | Emerald-100 | `#d1fae5` | Badge background |
| Warning | Amber-600 | `#d97706` | Low stock, pending |
| Warning bg | Amber-100 | `#fef3c7` | Badge background |
| Danger | Red-600 | `#dc2626` | Delete, errors, out of stock |
| Danger bg | Red-100 | `#fee2e2` | Badge background |
| Surface | White | `#ffffff` | Cards, modals, dropdowns |
| Background | Gray-50 | `#f9fafb` | Page background |
| Border | Gray-200 | `#e5e7eb` | Card borders, dividers |
| Text primary | Gray-900 | `#111827` | Headings, body text |
| Text secondary | Gray-500 | `#6b7280` | Labels, helper text |
| Text muted | Gray-400 | `#9ca3af` | Placeholders |

### Typography

| Element | Font | Size | Weight |
|---|---|---|---|
| Page title | Geist | 24px (text-2xl) | Semibold (600) |
| Section title | Geist | 18px (text-lg) | Medium (500) |
| Card header | Geist | 16px (text-base) | Semibold (600) |
| Body text | Geist | 14px (text-sm) | Normal (400) |
| Label | Geist | 14px (text-sm) | Medium (500) |
| Helper text | Geist | 12px (text-xs) | Normal (400) |
| Table header | Geist | 13px | Semibold (600) |
| Table cell | Geist | 14px | Normal (400) |
| Badge text | Geist | 12px (sm) / 13px (md) | Medium (500) |
| KPI value | Geist | 30px (text-3xl) | Bold (700) |

Font loaded via `next/font/google` with `variable: '--font-geist'`.

### Spacing Scale

Base unit: 4px. All spacing uses multiples or fractions of 4.

| Class | Pixels |
|---|---|
| p-1 | 4px |
| p-2 | 8px |
| p-3 | 12px |
| p-4 | 16px |
| p-5 | 20px |
| p-6 | 24px |
| p-8 | 32px |
| p-10 | 40px |
| p-12 | 48px |

### Border Radius

| Token | Value | Usage |
|---|---|---|
| rounded-sm | 4px | Badges, small elements |
| rounded (md) | 6px | Inputs, buttons, dropdowns |
| rounded-lg | 8px | Cards, modals |
| rounded-xl | 12px | Large modals, bottom sheets |

### Shadows

| Token | Value | Usage |
|---|---|---|
| shadow-sm | 0 1px 2px 0 rgb(0 0 0 / 0.04) | Cards |
| shadow (md) | 0 4px 6px -1px rgb(0 0 0 / 0.07) | Dropdowns, modals |
| shadow-lg | 0 10px 15px -3px rgb(0 0 0 / 0.08) | Modals on hover |

### Animation Speeds

| Speed | Duration | Usage |
|---|---|---|
| Fast | 150ms | Button press, hover effects |
| Normal | 200ms | Modal fade, dropdown open |
| Slow | 300ms | Sidebar expand/collapse |

### Icon Semantic Map (Lucide)

| Concept | Icon | Context |
|---|---|---|
| Products | Package | Nav, page icons |
| Search | Search | Search bars |
| Add | Plus | Create buttons |
| Actions | MoreHorizontal | Three-dot menus |
| Edit | Edit (Pencil) | Edit actions |
| Delete | Trash2 | Delete actions |
| Close | X | Close buttons |
| Success | Check | Toasts, confirmations |
| Error | AlertTriangle | Error states |
| Info | Info | Info toasts |
| Loading | Loader2 | Button loading state |
| Scan | ScanLine | Barcode scanner |
| Sort | ArrowUpDown | Table sort headers |
| Chevron | ChevronDown/Left/Right | Dropdowns, pagination |
| Menu | Menu | Hamburger menu |
| Home | Home | Dashboard nav |
| Settings | Settings | Settings nav |
| User | User | Profile |
| Stock/Inventory | PackageOpen | Stock pages |
| Trending | TrendingUp/Down | KPI trends |

### CSS Variables

```css
:root {
  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-accent: #6366f1;
  --color-success: #059669;
  --color-warning: #d97706;
  --color-danger: #dc2626;
  --font-sans: 'Geist', system-ui, sans-serif;
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-6: 24px; --space-8: 32px;
  --radius-sm: 4px;  --radius-md: 6px;
  --radius-lg: 8px;  --radius-xl: 12px;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.07);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.08);
  --transition-fast: 150ms ease;
  --transition-normal: 200ms ease;
  --transition-slow: 300ms ease;
  --sidebar-width: 240px;
  --sidebar-collapsed: 64px;
  --header-height: 64px;
  --bottom-nav-height: 56px;
}
```

---

## 3. Layout Structure

```
Desktop (lg+):
┌──────────────────────────────────────────────────┐
│ ┌──────────┐  ┌──────────────────────────────┐  │
│ │          │  │                              │  │
│ │ Sidebar  │  │      Main Content            │  │
│ │ 240px    │  │      (max-w-7xl)             │  │
│ │ Fixed    │  │      Scrollable              │  │
│ │          │  │                              │  │
│ │          │  │                              │  │
│ │          │  │                              │  │
│ └──────────┘  └──────────────────────────────┘  │
└──────────────────────────────────────────────────┘

Tablet (md):
┌──────────────────────────────────────────────────┐
│ ┌──────┐  ┌─────────────────────────────────┐   │
│ │  🟰  │  │  Header (breadcrumb + actions)  │   │
│ ├──────┤  ├─────────────────────────────────┤   │
│ │Icons │  │                                 │   │
│ │ only │  │      Main Content               │   │
│ │64px  │  │                                 │   │
│ └──────┘  └─────────────────────────────────┘   │
└──────────────────────────────────────────────────┘

Mobile (xs-sm):
┌──────────────────────────────────────────────────┐
│  ┌──────────────────────────────────────────┐    │
│  │  ← Back      Page Title            ⋮    │    │
│  ├──────────────────────────────────────────┤    │
│  │                                           │   │
│  │           Main Content                    │   │
│  │           (single column)                 │   │
│  │                                           │   │
│  ├──────────────────────────────────────────┤    │
│  │  🏠  📦  📋  ➕  ⚙️                     │    │
│  └──────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

---

## 4. Navigation Architecture

### Navigation Tree

```
App
├── Dashboard              /dashboard
├── Products               /products
│   ├── List               /products
│   ├── Create             /products/new
│   └── Edit               /products/[id]/edit
├── Categories             /categories
├── Suppliers              /suppliers
├── Stock
│   ├── Inventory View     /stock/inventory
│   ├── Stock In           /stock/in
│   └── Stock Out          /stock/out
├── Transactions           /transactions
├── Settings               /settings
└── Profile                /profile
```

### Sidebar Navigation Items

```
🏠  Dashboard
📦  Products
📁  Categories
🏢  Suppliers
📋  Stock
    ├── Current Inventory
    ├── Stock In
    └── Stock Out
🔄  Transactions
```

Bottom of sidebar: Settings ⚙️, Profile 👤

### Device Navigation Behavior

| Device | Navigation |
|---|---|
| Desktop (lg+) | Permanent left sidebar, 240px |
| Tablet (md) | Collapsible sidebar, toggle via hamburger. Icons-only when collapsed. |
| Mobile (xs-sm) | Bottom tab bar with 5 tabs: Home, Products, Transactions, Stock In, More. |

### User Flows

**Stock In:** Dashboard Quick Action → Search/Scan product → Enter quantity → Select supplier → Confirm → Toast success → Option to "Record another"

**Stock Out:** Dashboard Quick Action → Search/Scan product → Enter quantity → (optional: Customer/Reference) → Confirm → Toast success

**Dashboard:** Greeting → View KPIs → See low stock alerts → Click alert → Navigate to Stock In → Record arrival

**Product Management:** Products list → Search/filter → Click product → View details → Edit → Save → Back to list

**Low Stock:** Dashboard alert → Stock In flow → Stock updated → Badge changes from warning to success

### Breakpoint Reference

| Name | Min Width | Sidebar | Layout | Tables | Forms | Modals |
|---|---|---|---|---|---|---|
| xs | 0 | Bottom nav | 1 col | Cards | Stacked | Full screen |
| sm | 640px | Bottom nav | 1 col | H-scroll | Stacked | Full screen |
| md | 768px | Collapsible (64/240px) | 2 col | H-scroll | 2-col grid | Centered |
| lg | 1024px | Visible (240px) | Multi | Full | 2-col grid | Centered |
| xl | 1280px | Visible (240px) | Multi | Full | 2-col grid | Centered |

---

## 5. Page Designs

### Login

```
┌──────────────────────────────────────────┐
│                                          │
│              📦 Inventory                │
│              Management                  │
│                                          │
│   ┌──────────────────────────────────┐   │
│   │ Email                            │   │
│   │ [____________________________]   │   │
│   │                                  │   │
│   │ Password                         │   │
│   │ [____________________________]   │   │
│   │                                  │   │
│   │ ┌──────────────────────────────┐ │   │
│   │ │          Sign In            │ │   │
│   │ └──────────────────────────────┘ │   │
│   │                                  │   │
│   │ Don't have an account?           │   │
│   │ Create one                       │   │
│   └──────────────────────────────────┘   │
│                                          │
└──────────────────────────────────────────┘
```

- Centered card, max-w-sm
- No sidebar or header
- Error message above button on failure
- Loading state: button shows spinner + "Signing in..."

### Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  Good morning, John!                    🏪 John's Store     │
│                                                                      │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                   │
│ │ 📦 247  │ │ ⚠️  12  │ │ 📥 89   │ │ 📤 156  │                   │
│ │Products │ │Low Stock│ │In This  │ │Out This │                   │
│ │         │ │         │ │Month    │ │Month    │                   │
│ └─────────┘ └─────────┘ └─────────┘ └─────────┘                   │
│                                                                      │
│ ┌─────────────────────┐ ┌─────────────────────┐                   │
│ │ Low Stock Alerts    │ │ Quick Actions       │                   │
│ │                     │ │                     │                   │
│ │ Milk        Stock:2 │ │ [+ Stock In]        │                   │
│ │ Bread       Stock:3 │ │ [- Stock Out]       │                   │
│ │ Eggs        Stock:1 │ │ [+ New Product]     │                   │
│ │                     │ │                     │                   │
│ │ View all 12 →       │ │                     │                   │
│ └─────────────────────┘ └─────────────────────┘                   │
│                                                                      │
│ ┌──────────────────────────────────────────────────────────────┐   │
│ │ Recent Transactions                                          │   │
│ │ ┌──────┬──────────┬────────┬──────┬──────────┐              │   │
│ │ │Time  │ Product  │ Type   │ Qty  │ Ref      │              │   │
│ │ ├──────┼──────────┼────────┼──────┼──────────┤              │   │
│ │ │10:32 │ Pepsi    │ IN ✅  │ +50  │ SUP-001  │              │   │
│ │ │10:15 │ Milk     │ OUT ❌ │ -2   │ —        │              │   │
│ │ └──────┴──────────┴────────┴──────┴──────────┘              │   │
│ └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

**KPI Cards:** Products count, Low Stock count, Stock In this month, Stock Out this month

### Products List

```
┌─────────────────────────────────────────────────────────────┐
│  Products                                          + Add    │
│                                                                      │
│  ┌────────────────────────────────────────────────────────┐        │
│  │ 🔍 Search products...  [All Cat ▼]  [All Supp ▼]     │        │
│  └────────────────────────────────────────────────────────┘        │
│                                                                      │
│  ┌──────┬──────────┬────────┬───────┬────────┬──────────┬─────────┐│
│  │ SKU  │ Name     │ Price  │ Stock │ Cat.   │ Supplier │ Actions ││
│  ├──────┼──────────┼────────┼───────┼────────┼──────────┼─────────┤│
│  │ PE1  │ Pepsi    │ $1.50  │ 97 ✅ │ Bev.   │ Coca Co  │ ⋮       ││
│  │ ML1  │ Milk     │ $2.00  │ 2 ⚠  │ Dairy  │ FreshFarm│ ⋮       ││
│  └──────┴──────────┴────────┴───────┴────────┴──────────┴─────────┘│
│                                                                      │
│  Showing 2 of 247                                   ← 1 2 3 ... 62 →│
└─────────────────────────────────────────────────────────────────────┘
```

- Stock column: number + badge (green if >5, amber if ≤5)
- Actions: three-dot dropdown → Edit, Stock In, Discontinue

### Product Create / Edit

```
┌─────────────────────────────────────────────────────────────┐
│  ← Products  /  New Product              [Cancel]  [Save]   │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  Product Information                                     │       │
│  │                                                          │       │
│  │  ┌──────────────────┐  ┌──────────────────┐             │       │
│  │  │ SKU *            │  │ Barcode          │             │       │
│  │  │ [PEP001        ] │  │ [____________] 📷│             │       │
│  │  └──────────────────┘  └──────────────────┘             │       │
│  │                                                          │       │
│  │  ┌──────────────────────────────────────────────────┐   │       │
│  │  │ Name *                                           │   │       │
│  │  │ [Pepsi 500ml                                   ]│   │       │
│  │  └──────────────────────────────────────────────────┘   │       │
│  │                                                          │       │
│  │  ┌──────────────────┐  ┌──────────────────┐             │       │
│  │  │ Price *          │  │ Category *       │             │       │
│  │  │ [$1.50         ] │  │ [Beverages   ▼] │             │       │
│  │  └──────────────────┘  └──────────────────┘             │       │
│  │                                                          │       │
│  │  ┌──────────────────┐                                   │       │
│  │  │ Supplier *       │                                   │       │
│  │  │ [Coca-Cola   ▼] │                                   │       │
│  │  └──────────────────┘                                   │       │
│  └─────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────┘
```

- Two-column layout for side-by-side fields
- Scanner button opens camera modal (DEFERRED — implement later)

### Categories / Suppliers List

```
┌─────────────────────────────────────────────────────────────┐
│  Categories                                       + Add     │
│                                                                      │
│  ┌────────────────────────────────────────────────────────┐        │
│  │ Name                   │ Products │ Actions            │        │
│  ├────────────────────────────────────────────────────────┤        │
│  │ 🥤 Beverages          │ 45       │ Edit  Delete        │        │
│  │ 🥛 Dairy              │ 23       │ Edit  Delete        │        │
│  └────────────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────────────┘
```

### Inventory View

```
┌─────────────────────────────────────────────────────────────┐
│  Inventory                                                   │
│                                                                      │
│  ┌──────┬──────────┬──────────┬───────┬──────────────────┐         │
│  │ SKU  │ Product  │ Category │ Stock │ Last Updated     │         │
│  ├──────┼──────────┼──────────┼───────┼──────────────────┤         │
│  │ PE1  │ Pepsi    │ Bev.     │ 97 ✅ │ 2 hours ago      │         │
│  │ ML1  │ Milk     │ Dairy    │ 2 ⚠  │ 30 min ago       │         │
│  └──────┴──────────┴──────────┴───────┴──────────────────┘         │
│                                                                      │
│  Filter: [All Cat ▼] [Stock: All ▼]                                 │
└─────────────────────────────────────────────────────────────────────┘
```

- Stock filter: All, In Stock (>5), Low Stock (≤5)

### Stock In / Stock Out

```
┌─────────────────────────────────────────────────────────────┐
│  Stock In                                         [Complete] │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  Step 1: Find Product                                    │       │
│  │                                                          │       │
│  │  ┌────────────────────────┐  ┌──────────┐               │       │
│  │  │ 🔍 Search or scan...  │  │ [📷 Scan]│               │       │
│  │  └────────────────────────┘  └──────────┘               │       │
│  │                                                          │       │
│  │  ┌─────────┬──────────┬─────────┬─────────┐             │       │
│  │  │ Pepsi   │ PE1      │ $1.50   │ Stock:97│ [Select]   │       │
│  │  └─────────┴──────────┴─────────┴─────────┘             │       │
│  │                                                          │       │
│  │  Selected: Pepsi (Stock: 97)                            │       │
│  │  ┌────────────────┐  ┌──────────────────┐               │       │
│  │  │ Quantity *     │  │ Supplier *       │               │       │
│  │  │ [ 50         ]│  │ [Coca-Cola   ▼] │               │       │
│  │  └────────────────┘  └──────────────────┘               │       │
│  │                                                          │       │
│  └─────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────┘
```

- Stock Out: no supplier field, optional customer/reference field
- Quantity cannot exceed current stock (Stock Out)
- After complete: toast + "Record another" or "Back to dashboard"

### Transactions History

```
┌─────────────────────────────────────────────────────────────┐
│  Transactions                                                │
│                                                                      │
│  ┌────────────────────────────────────────────────────────┐        │
│  │ 🔍 Search... [Type: All ▼] [From: 📅] [To: 📅]      │        │
│  └────────────────────────────────────────────────────────┘        │
│                                                                      │
│  ┌───────┬──────────┬────────┬──────┬──────────┬──────────────────┐│
│  │ Time  │ Product  │ Type   │ Qty  │ Reference│ Notes            ││
│  ├───────┼──────────┼────────┼──────┼──────────┼──────────────────┤│
│  │10:32AM│ Pepsi    │ IN ✅  │ +50  │ SUP-001  │ Weekly order     ││
│  │10:15AM│ Milk     │ OUT ❌ │ -2   │ —        │ Customer sale    ││
│  │09:30AM│ Eggs     │ ADJ ⚠ │ -5   │ ADJ-001  │ Damaged          ││
│  └───────┴──────────┴────────┴──────┴──────────┴──────────────────┘│
└─────────────────────────────────────────────────────────────────────┘
```

- Filters: Type (All, Stock In, Stock Out, Adjustment), Date range
- Type column: icon + colored badge

### Scanner Modal (DEFERRED — implement later)

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│              ┌──────────────────────────────┐                │
│              │                              │                │
│              │      ┌──────────────┐        │                │
│              │      │              │        │                │
│              │      │    CAMERA    │        │                │
│              │      │   PREVIEW    │        │                │
│              │      │              │        │                │
│              │      └──────────────┘        │                │
│              │                              │                │
│              │   Point camera at barcode    │                │
│              │                              │                │
│              │   ┌──────────────────────┐   │                │
│              │   │ Or enter SKU manually│   │                │
│              │   └──────────────────────┘   │                │
│              │                              │                │
│              │         [Cancel]             │                │
│              └──────────────────────────────┘                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Settings

```
┌─────────────────────────────────────────────────────────────┐
│  Settings                                                    │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  Store Information                                       │       │
│  │  ┌────────────────────────────────────────────────────┐  │       │
│  │  │ Store Name     [John's Store                    ]  │  │       │
│  │  │ Low Stock Alert [ 5     ] units or below          │  │       │
│  │  └────────────────────────────────────────────────────┘  │       │
│  │                                         [Save Changes]   │       │
│  └─────────────────────────────────────────────────────────┘       │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  Danger Zone                                              │       │
│  │  ┌────────────────────────────────────────────────────┐  │       │
│  │  │ Delete my store and all data   [Delete]            │  │       │
│  │  └────────────────────────────────────────────────────┘  │       │
│  └─────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────┘
```

### Profile

```
┌─────────────────────────────────────────────────────────────┐
│  Profile                                                     │
│                                                                      │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  ┌────────────────────────────────────────────────────┐  │       │
│  │  │ Name     [John                                  ] │  │       │
│  │  │ Email    john@example.com (cannot change)          │  │       │
│  │  │ ┌──────────────────┐                               │  │       │
│  │  │ │ Change Password  │                               │  │       │
│  │  │ └──────────────────┘                               │  │       │
│  │  └────────────────────────────────────────────────────┘  │       │
│  │                                         [Save Changes]   │       │
│  └─────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 6. Component Library

### Button

| Variant | Background | Text | Border | Usage |
|---|---|---|---|---|
| Primary | Blue-600 | White | None | Main actions: Save, Create, Confirm |
| Secondary | Transparent | Gray-700 | Gray-300 | Alternative: Cancel, Back |
| Danger | Red-600 | White | None | Destructive: Delete, Remove |
| Ghost | Transparent | Gray-700 | None | Toolbar, close |
| Link | Transparent | Blue-600 | None | Inline text |

| Size | Height | Padding | Font |
|---|---|---|---|
| sm | 32px | px-3 | 13px |
| md | 38px | px-4 | 14px |
| lg | 46px | px-6 | 16px |

States: Default, Hover (brightness-90), Focus (ring-2), Active (scale-98), Disabled (opacity-50), Loading (spinner icon).

### Input

Variants: Default, With icon, With error, Disabled.
States: Default (Gray-300 border), Focus (Blue-500 ring), Error (Red-500), Disabled (Gray-100 bg), Hover (Gray-400 border).
Every input has: Label, optional helper text, error message, required indicator, focus ring.

### Select

Same visual style as Input. Placeholder (Gray-400), Selected (Gray-900), Error, Disabled.

### Badge

| Variant | Background | Text | Usage |
|---|---|---|---|
| Success | Emerald-100 | Emerald-800 | In Stock, Active |
| Warning | Amber-100 | Amber-800 | Low Stock, Pending |
| Danger | Red-100 | Red-800 | Out of Stock |
| Info | Sky-100 | Sky-800 | Adjustment |
| Neutral | Gray-100 | Gray-800 | Count, default |

Sizes: sm (20px, 12px), md (24px, 13px).

### Card

White bg, Gray-200 border, rounded-lg, shadow-sm, p-6.
Optional: Header (title + actions), Body, Footer.

### KPI Card

Same as Card + text-3xl font-bold value, colored icon circle, label below value, optional trend arrow. Entire card is clickable.

### Table

Header: Gray-50 bg, 13px semibold. Rows: White, hover: Gray-50. Bottom border Gray-200.
Features: Sortable columns, checkbox column (optional), action column right-aligned.
States: Loading (skeleton rows), Empty (EmptyState), Error (ErrorState), Empty filter results ("No results match").

### Modal

Black overlay at 50%, centered, max-w-lg (default) / max-w-2xl (large). rounded-xl. Fade + scale animation.
Sections: Header (title + X close), Body (scrollable), Footer (actions).
Dismiss: Click overlay, Esc, X button.

### Dropdown

Trigger (button or icon), positioned below, min-w-[180px]. White bg, rounded-md, shadow-md, z-50.
Items: Text + icon + optional shortcut. Danger items in red.

### Toast

Position: Top-right (desktop), top-center (mobile).

| Variant | Icon | Color | Duration |
|---|---|---|---|
| Success | CheckCircle | Green | 4s auto-dismiss |
| Error | XCircle | Red | Manual dismiss |
| Warning | AlertTriangle | Amber | Manual dismiss |
| Info | Info | Blue | 4s auto-dismiss |

### Skeleton

Shapes: Rectangle, Circle, Text line. Animation: pulse-subtle. Color: Gray-200.

### Empty State

Large icon (48px, gray-300), title, description, CTA button.

### Error State

Red alert icon, title, description, "Try Again" button.

### Responsive Component Swaps

| Component | Desktop | Mobile |
|---|---|---|
| Layout | Sidebar + Content | BottomNav + Content |
| Page header | Breadcrumb | Back button + title |
| Add button | In header bar | FAB (bottom-right) |
| Date picker | Calendar dropdown | Native input type="date" |
| Select | Custom dropdown | Native select |
| Actions | Three-dot menu | Bottom action sheet |

---

## 7. Responsive Behavior by Page

### Dashboard
- xs-sm: 1 col stacked KPIs, stacked alerts + actions, full width transactions
- md: 2×2 KPI grid, alerts + actions side by side
- lg+: 4 KPIs in a row, side by side alerts + actions

### Tables (Products, Inventory, Transactions, Categories, Suppliers)
- xs-sm: Card view for products; horizontal scroll for simpler tables
- md: Full table with horizontal scroll
- lg+: Full table, no scroll

### Forms (Product Create, Stock In/Out)
- xs-sm: Single column, stacked
- md+: Two-column grid for side-by-side fields

### Modals
- xs-sm: Full screen, bottom sheet style
- md+: Centered modal

---

## 8. Tailwind Configuration

```js
// tailwind.config.ts — theme extensions
{
  colors: {
    brand: { 50-900 },  // blue scale
    accent: { 50-900 }, // indigo scale
    success: { 100, 600, 800 },
    warning: { 100, 600, 800 },
    danger:  { 100, 600, 800 },
  },
  fontFamily: {
    sans: ['Geist', 'system-ui', 'sans-serif'],
  },
  spacing: { 0.5: '2px', 1: '4px', 1.5: '6px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px', 8: '32px', 10: '40px', 12: '48px' },
  borderRadius: { sm: '4px', DEFAULT: '6px', md: '6px', lg: '8px', xl: '12px' },
  boxShadow: { sm: '...', DEFAULT: '...', md: '...', lg: '...' },
  animation: { 'fade-in', 'slide-up', 'slide-right', 'scale-in', 'pulse-subtle' },
}
```

Plugin: `tailwindcss-animate` for animation utilities.

---

## 9. File Structure (UI Layer)

```
src/shared/ui/
  Button.tsx / Button.types.ts
  Input.tsx / Select.tsx / SearchBar.tsx
  Badge.tsx / Card.tsx / KpiCard.tsx
  Table.tsx / Pagination.tsx
  Modal.tsx / Dropdown.tsx
  Toast.tsx / ToastProvider.tsx
  Skeleton.tsx / EmptyState.tsx / ErrorState.tsx
  icons.ts
  index.ts

src/shared/lib/
  supabase.ts / supabase-browser.ts / supabase-server.ts

src/shared/hooks/
  useMediaQuery.ts / useDebounce.ts
```

---

## 10. Naming Conventions

- All text labels use sentence case: "Product name", not "Product Name"
- Buttons use action verbs: "Create product", "Save", "Delete"
- Error messages are specific: "Stock cannot be negative" not "Invalid input"
- Empty states are helpful: "No products yet. Create your first product."
- Components: PascalCase, one file per component, Props interface exported
