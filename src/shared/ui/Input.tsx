import type { ComponentProps, ReactNode } from 'react'

import { cx } from '@/shared/lib/cx'

type InputProps = ComponentProps<'input'> & {
  /** Декоративна іконка зліва, як лупа в полі пошуку */
  icon?: ReactNode
}

/** className, як і в Select та Checkbox, стосується обгортки: ним задають місце в розкладці */
export function Input({ icon, className, ...props }: InputProps) {
  return (
    <div className={cx('relative', className)}>
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
          {icon}
        </span>
      )}
      <input
        className={cx(
          'h-11 w-full rounded-10 border border-line bg-surface px-3 text-16 placeholder:text-muted aria-invalid:border-error',
          icon !== undefined && 'pl-11',
        )}
        {...props}
      />
    </div>
  )
}
