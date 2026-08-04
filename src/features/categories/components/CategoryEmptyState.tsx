import Link from "next/link"
import { Layers } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Button } from "@/shared/ui/Button"

interface CategoryEmptyStateProps {
  isSearching?: boolean
}

export function CategoryEmptyState({ isSearching }: CategoryEmptyStateProps) {
  if (isSearching) {
    return (
      <EmptyState
        icon={Layers}
        title="No categories match your search"
        description="Try adjusting your search terms or filters."
      />
    )
  }

  return (
    <EmptyState
      icon={Layers}
      title="No categories yet"
      description="Create categories to organize your products into logical groups."
      action={
        <Link href="/categories/new">
          <Button>Add Category</Button>
        </Link>
      }
    />
  )
}
