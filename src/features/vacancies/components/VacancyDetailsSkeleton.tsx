import { Skeleton } from '@/shared/ui/Skeleton'

export function VacancyDetailsSkeleton() {
  return (
    // aria-hidden на корені, щоб скрінрідер не оголошував роздільники. Про завантаження каже
    // role="status" сторінки
    <div
      aria-hidden="true"
      className="flex flex-col gap-5 rounded-20 border border-line bg-surface p-5 md:gap-6 md:rounded-16 md:p-8"
    >
      <div className="flex gap-4">
        <Skeleton className="size-14 shrink-0 rounded-12 md:size-18" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-3/4 md:h-8.5 md:w-1/2" />
          <Skeleton className="h-5.5 w-1/3 md:w-1/5" />
        </div>
      </div>
      <hr className="border-divider" />
      <div className="flex flex-col gap-4 md:flex-row md:gap-12">
        <Skeleton className="h-10.5 w-36" />
        <Skeleton className="h-10.5 w-36" />
        <Skeleton className="h-10.5 w-36" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-7.5 w-14 rounded-full" />
        <Skeleton className="h-7.5 w-12 rounded-full" />
        <Skeleton className="h-7.5 w-20 rounded-full" />
      </div>
      <hr className="border-divider" />
      <div className="flex max-w-190 flex-col gap-3">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-19.5 w-full" />
        <Skeleton className="h-13 w-full" />
      </div>
    </div>
  )
}
