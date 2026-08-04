import Link from "next/link"
import { Users } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Button } from "@/shared/ui/Button"

interface SupplierEmptyStateProps {
  isSearching?: boolean
}

export function SupplierEmptyState({ isSearching }: SupplierEmptyStateProps) {
  if (isSearching) {
    return (
      <EmptyState
        icon={Users}
        title="No suppliers match your search"
        description="Try adjusting your search terms or filters."
      />
    )
  }

  return (
    <EmptyState
      icon={Users}
      title="No suppliers yet"
      description="Add your first supplier to start tracking who provides your products."
      action={
        <Link href="/suppliers/new">
          <Button>Add Supplier</Button>
        </Link>
      }
    />
  )
}
