import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cx } from '@/shared/lib/cx'

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = Omit<ComponentProps<'select'>, 'children'> & {
  options: SelectOption[]
}

/**
 * Нативний select: на телефоні відкривається системний список, а клавіатура і скрінрідери
 * працюють без додаткового коду. Макет малює лише закритий стан, його й стилізуємо.
 */
export function Select({ options, className, ...props }: SelectProps) {
  return (
    <div className={cx('relative', className)}>
      <select
        className="h-11 w-full cursor-pointer appearance-none truncate rounded-10 border border-line bg-surface pr-11 pl-3 text-16"
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-6 -translate-y-1/2"
      />
    </div>
  )
}
