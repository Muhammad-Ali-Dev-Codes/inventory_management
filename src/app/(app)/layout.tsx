"use client"

import { Suspense, useEffect, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Sidebar } from "@/shared/ui/Sidebar"
import { Header } from "@/shared/ui/Header"
import { BottomNav } from "@/shared/ui/BottomNav"
import { OfflineIndicator } from "@/shared/ui/OfflineIndicator"
import { Skeleton } from "@/shared/ui/Skeleton"

function AppShellSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-busy="true">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="h-10 w-full max-w-md" />
      <Skeleton className="h-48 w-full" />
    </div>
  )
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const queryClient = useQueryClient()

  // Trigger TanStack Query refresh after offline sync completes
  useEffect(() => {
    const handler = () => {
      queryClient.invalidateQueries()
    }
    window.addEventListener("offline-sync-complete", handler)
    return () => window.removeEventListener("offline-sync-complete", handler)
  }, [queryClient])

  return (
    <>
      <OfflineIndicator />
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
      <Header onMenuClick={() => setMobileMenuOpen((open) => !open)} />
      <main id="main-content" className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-16 md:ml-[var(--sidebar-collapsed)] lg:ml-[var(--sidebar-width)] md:pt-0 pb-[var(--bottom-nav-height)] md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Suspense fallback={<AppShellSkeleton />}>
            {children}
          </Suspense>
        </div>
      </main>
      <BottomNav />
    </>
  )
}
