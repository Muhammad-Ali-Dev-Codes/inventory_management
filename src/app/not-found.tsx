import Link from "next/link"
import { SearchX } from "lucide-react"
import { EmptyState } from "@/shared/ui/EmptyState"
import { Button } from "@/shared/ui/Button"

export default function NotFound() {
  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="The page you're looking for doesn't exist or may have been moved."
        action={
          <Link href="/">
            <Button>Go to home</Button>
          </Link>
        }
      />
    </div>
  )
}
