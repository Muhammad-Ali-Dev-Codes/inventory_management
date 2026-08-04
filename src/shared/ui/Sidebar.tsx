"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/shared/utils"
import { Package, LayoutDashboard, FolderOpen, Building2, PackageOpen, ChevronLeft, ArrowDownToLine, ArrowUpFromLine, History, X } from "lucide-react"
import { useEffect, useState } from "react"

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Categories", href: "/categories", icon: FolderOpen },
  { label: "Suppliers", href: "/suppliers", icon: Building2 },
  { label: "Stock In", href: "/stock-in", icon: ArrowDownToLine },
  { label: "Stock Out", href: "/stock-out", icon: ArrowUpFromLine },
  { label: "Transactions", href: "/transactions", icon: History },
  { label: "Inventory", href: "/inventory", icon: PackageOpen },
]

export interface SidebarProps {
  className?: string
  mobileOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ className, mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const isActive = (href: string) => pathname.startsWith(href)

  // Close the mobile drawer with Escape and when the route changes.
  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mobileOpen, onClose])

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300",
          collapsed ? "w-[var(--sidebar-collapsed)]" : "w-[var(--sidebar-width)]",
          "hidden md:flex",
          mobileOpen && "flex",
          className,
        )}
      >
        <div className={cn("flex h-16 items-center border-b border-gray-100 dark:border-gray-800 px-4", collapsed && "justify-center")}>
          {!collapsed && (
            <Link href="/" onClick={onClose} className="flex items-center gap-2">
              <Package className="h-6 w-6 text-brand-600" />
              <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">Inventory</span>
            </Link>
          )}
          {collapsed && (
            <Link href="/" onClick={onClose}>
              <Package className="h-6 w-6 text-brand-600" />
            </Link>
          )}
          {mobileOpen && !collapsed && (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto rounded-md p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-4" aria-label="Main navigation">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100",
                      collapsed && "justify-center px-2",
                    )}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-gray-100 dark:border-gray-800 p-2">
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
              collapsed && "justify-center",
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  )
}

