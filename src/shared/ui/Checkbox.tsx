import { Check } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cx } from '@/shared/lib/cx'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'>

/**
 * Нативний чекбокс з вимкненим стандартним виглядом, галочку малює іконка поверх нього.
 * У режимі високої контрастності Windows повертаємо системний вигляд, бо фон там не малюється.
 */
export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <span className={cx('relative flex size-5 shrink-0', className)}>
      <input
        type="checkbox"
        className="peer size-5 cursor-pointer appearance-none rounded-5 border border-line bg-surface checked:border-accent checked:bg-accent forced-colors:appearance-auto"
        {...props}
      />
      <Check
        aria-hidden="true"
        strokeWidth={3}
        className="pointer-events-none absolute inset-0.5 hidden size-4 text-white peer-checked:block forced-colors:hidden"
      />
    </span>
  )
}
