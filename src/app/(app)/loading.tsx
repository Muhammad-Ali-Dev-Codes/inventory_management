import { Skeleton, SkeletonCard } from "@/shared/ui/Skeleton"

export default function Loading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-busy="true">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="h-10 w-full max-w-md" />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  )
}
