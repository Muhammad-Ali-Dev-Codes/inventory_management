"use client"

import Link from "next/link"
import { History } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Button } from "@/shared/ui/Button"

export function TransactionsEmptyState() {
  return (
    <EmptyState
      icon={History}
      title="No transactions yet"
      description="Stock movements will appear here once you receive or sell stock."
      action={
        <Link href="/stock-in/new">
          <Button>Record Stock In</Button>
        </Link>
      }
    />
  )
}
