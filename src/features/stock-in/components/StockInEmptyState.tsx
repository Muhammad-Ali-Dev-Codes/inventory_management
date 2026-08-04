"use client"

import Link from "next/link"
import { ArrowDownToLine } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Button } from "@/shared/ui/Button"

export function StockInEmptyState() {
  return (
    <EmptyState
      icon={ArrowDownToLine}
      title="No stock-in records yet"
      description="Record your first goods receipt to track incoming inventory and costs."
      action={
        <Link href="/stock-in/new">
          <Button>Record First Stock In</Button>
        </Link>
      }
    />
  )
}
