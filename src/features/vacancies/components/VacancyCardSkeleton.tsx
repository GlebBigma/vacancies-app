import { Skeleton } from '@/shared/ui/Skeleton'

export function VacancyCardSkeleton() {
  return (
    <div className="flex gap-3 rounded-20 border border-line bg-surface p-4 md:gap-4 md:rounded-16 md:px-6 md:py-5">
      <Skeleton className="size-12 shrink-0 md:size-14" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5.5 w-3/4 md:h-6.5 md:w-1/3" />
        <Skeleton className="h-4 w-1/3 md:w-1/5" />
        <Skeleton className="h-4 w-1/2 md:w-1/4" />
        <div className="flex gap-2">
          <Skeleton className="h-7.5 w-14 rounded-full" />
          <Skeleton className="h-7.5 w-12 rounded-full" />
          <Skeleton className="h-7.5 w-20 rounded-full" />
        </div>
      </div>
    </div>
  )
}
