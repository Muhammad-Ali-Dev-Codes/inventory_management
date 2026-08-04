import Link from "next/link"
import {
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Truck,
  Tags,
  History,
} from "lucide-react"

const ACTIONS = [
  { label: "Add Product", href: "/products/new", icon: Plus, color: "bg-brand-50 text-brand-600" },
  { label: "Receive Stock", href: "/stock-in/new", icon: ArrowDownToLine, color: "bg-success-50 text-success-600" },
  { label: "Sell Product", href: "/stock-out/new", icon: ArrowUpFromLine, color: "bg-danger-50 text-danger-600" },
  { label: "Create Supplier", href: "/suppliers/new", icon: Truck, color: "bg-violet-50 text-violet-600" },
  { label: "Create Category", href: "/categories/new", icon: Tags, color: "bg-blue-50 text-blue-600" },
  { label: "Transaction History", href: "/transactions", icon: History, color: "bg-amber-50 text-amber-600" },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {ACTIONS.map((action) => {
        const Icon = action.icon
        return (
          <Link
            key={action.href}
            href={action.href}
            className="flex flex-col items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white p-4 text-center shadow-sm transition-all hover:border-gray-300 hover:shadow-md"
          >
            <span className={`rounded-lg p-2.5 ${action.color}`}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-xs font-medium text-gray-700">
              {action.label}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
