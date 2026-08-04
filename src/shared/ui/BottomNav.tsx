"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/shared/utils"
import { LayoutDashboard, Package, ArrowDownToLine, ArrowUpFromLine, History } from "lucide-react"

const navItems = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Stock In", href: "/stock-in", icon: ArrowDownToLine },
  { label: "Stock Out", href: "/stock-out", icon: ArrowUpFromLine },
  { label: "History", href: "/transactions", icon: History },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex h-[var(--bottom-nav-height)] items-center justify-around border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 md:hidden"
      aria-label="Mobile navigation"
    >
      {navItems.map((item) => {
        const Icon = item.icon
        const active = pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-full flex-1 flex-col items-center justify-center gap-0.5 px-3 text-xs font-medium transition-colors",
              active ? "text-brand-600 dark:text-brand-400" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200",
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
