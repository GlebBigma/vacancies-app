import { cx } from '@/shared/lib/cx'

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx('block rounded-10 bg-divider motion-safe:animate-pulse', className)}
    />
  )
}
