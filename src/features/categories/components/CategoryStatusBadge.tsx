import { cn } from "@/shared/utils"

interface CategoryStatusBadgeProps {
  status: "active" | "archived"
}

const styles: Record<"active" | "archived", string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-900/30 dark:text-emerald-400 dark:ring-emerald-500/30",
  archived: "bg-gray-50 text-gray-600 ring-gray-500/10 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-500/30",
}

const labels: Record<"active" | "archived", string> = {
  active: "Active",
  archived: "Archived",
}

export function CategoryStatusBadge({ status }: CategoryStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset",
        styles[status],
      )}
    >
      {labels[status]}
    </span>
  )
}
