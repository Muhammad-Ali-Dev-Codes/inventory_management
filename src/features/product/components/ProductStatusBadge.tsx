import { Badge } from "@/shared/ui/Badge"

interface ProductStatusBadgeProps {
  status: "active" | "archived"
}

export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
  return (
    <Badge variant={status === "active" ? "success" : "neutral"}>
      {status === "active" ? "Active" : "Archived"}
    </Badge>
  )
}
