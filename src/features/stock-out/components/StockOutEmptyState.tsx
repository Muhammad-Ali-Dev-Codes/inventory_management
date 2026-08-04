"use client"

import Link from "next/link"
import { ArrowUpFromLine } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Button } from "@/shared/ui/Button"

export function StockOutEmptyState() {
  return (
    <EmptyState
      icon={ArrowUpFromLine}
      title="No sales yet"
      description="Record your first sale to start tracking outgoing inventory."
      action={
        <Link href="/stock-out/new">
          <Button>Record First Sale</Button>
        </Link>
      }
    />
  )
}
