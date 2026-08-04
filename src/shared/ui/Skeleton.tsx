import { cn } from "@/shared/utils"

export interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse-subtle rounded bg-gray-200 dark:bg-gray-800", className)}
    />
  )
}

export function SkeletonText({ className }: SkeletonProps) {
  return <Skeleton className={cn("h-4 w-full", className)} />
}

function SkeletonCircle({ className }: SkeletonProps) {
  return <Skeleton className={cn("h-10 w-10 rounded-full", className)} />
}

export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <div className={cn("rounded-lg border border-gray-200 dark:border-gray-800 p-6", className)}>
      <div className="flex items-center gap-4">
        <SkeletonCircle />
        <div className="flex-1 space-y-2">
          <SkeletonText className="w-1/3" />
          <SkeletonText className="w-1/2" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <SkeletonText />
        <SkeletonText className="w-3/4" />
      </div>
    </div>
  )
}
