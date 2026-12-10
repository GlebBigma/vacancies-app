import type { ReactNode } from 'react'

import { cx } from '@/shared/lib/cx'

const VARIANTS = {
  hot: 'bg-hot-soft text-hot',
  closed: 'bg-closed-soft text-closed',
} as const

// У макеті бейдж на сторінці вакансії вищий, ніж у картці: висота рядка 20 замість 16
const SIZES = {
  card: 'text-13/4',
  details: 'text-13/5',
} as const

type BadgeProps = {
  variant: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  children: ReactNode
  className?: string
}

export function Badge({ variant, size = 'card', children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 rounded-full px-2.5 py-0.5 whitespace-nowrap',
        SIZES[size],
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
