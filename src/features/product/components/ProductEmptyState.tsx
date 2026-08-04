import Link from "next/link"
import { Package } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { cn } from "@/shared/utils"

interface ProductEmptyStateProps {
  isSearching?: boolean
}

export function ProductEmptyState({ isSearching }: ProductEmptyStateProps) {
  if (isSearching) {
    return (
      <EmptyState
        icon={Package}
        title="No products match your search"
        description="Try adjusting your search terms or filters."
      />
    )
  }

  return (
    <EmptyState
      icon={Package}
      title="No products yet"
      description="Add your first product to start managing inventory."
      action={
        <Link
          href="/products/new"
          className={cn(
            "inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-medium rounded-xl",
            "bg-gray-900 text-white hover:bg-gray-800 transition-all duration-200",
          )}
        >
          Add Product
        </Link>
      }
    />
  )
}
