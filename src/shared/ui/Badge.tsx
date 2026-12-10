import type { ReactNode } from 'react'

import { cx } from '@/shared/lib/cx'

const VARIANTS = {
  hot: 'bg-hot-soft text-hot',
  closed: 'bg-closed-soft text-closed',
} as const

type BadgeProps = {
  variant: keyof typeof VARIANTS
  children: ReactNode
  className?: string
}

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-13/4 whitespace-nowrap',
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
