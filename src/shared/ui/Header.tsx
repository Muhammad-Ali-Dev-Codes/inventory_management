"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/shared/utils"
import { Menu, User, LogOut, ChevronRight, Home } from "lucide-react"
import { useAuth } from "@/features/auth/hooks"
import { logout } from "@/features/auth/services/logout"
import { Dropdown } from "./Dropdown"
import { ThemeToggle } from "./ThemeToggle"

const breadcrumbMap: Record<string, string> = {
  dashboard: "Dashboard",
  products: "Products",
  categories: "Categories",
  suppliers: "Suppliers",
  stock_in: "Stock In",
  stock_out: "Stock Out",
  transactions: "Transactions",
  inventory: "Inventory",
  settings: "Settings",
  profile: "Profile",
}

function getBreadcrumbs(path: string) {
  const segments = path.split("/").filter(Boolean)
  return segments.map((seg, i) => ({
    label: breadcrumbMap[seg] ?? seg.charAt(0).toUpperCase() + seg.slice(1),
    href: "/" + segments.slice(0, i + 1).join("/"),
  }))
}

export interface HeaderProps {
  onMenuClick?: () => void
  className?: string
}

export function Header({ onMenuClick, className }: HeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const breadcrumbs = getBreadcrumbs(pathname)
  const { user } = useAuth()

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 lg:px-6",
        "md:ml-[var(--sidebar-collapsed)] lg:ml-[var(--sidebar-width)]",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-md p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="hidden sm:flex">
          <ol className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <li>
              <Link href="/dashboard" className="hover:text-gray-700 dark:hover:text-gray-200">
                <Home className="h-4 w-4" />
              </Link>
            </li>
            {breadcrumbs.map((crumb, i) => (
              <li key={crumb.href} className="flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                {i === breadcrumbs.length - 1 ? (
                  <span className="font-medium text-gray-900 dark:text-gray-100" aria-current="page">
                    {crumb.label}
                  </span>
                ) : (
                  <Link href={crumb.href} className="hover:text-gray-700 dark:hover:text-gray-200">
                    {crumb.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <span className="hidden text-sm text-gray-500 dark:text-gray-400 md:block">
          {user?.email}
        </span>

        <Dropdown
          align="right"
          trigger={
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 dark:bg-brand-900/30 text-sm font-medium text-brand-600 dark:text-brand-400">
              {user?.email?.charAt(0).toUpperCase() ?? "U"}
            </span>
          }
          items={[
            {
              label: "Profile",
              icon: <User className="h-4 w-4" />,
              onClick: () => router.push("/profile"),
            },
            {
              label: "Sign out",
              icon: <LogOut className="h-4 w-4" />,
              onClick: () => {
                logout()
              },
            },
          ]}
        />
      </div>
    </header>
  )
}
