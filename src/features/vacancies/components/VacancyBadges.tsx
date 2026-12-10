import type { ComponentProps } from 'react'

import { cx } from '@/shared/lib/cx'
import { Badge } from '@/shared/ui/Badge'

import type { Vacancy } from '../api/schemas'

type VacancyBadgesProps = {
  vacancy: Pick<Vacancy, 'isHot' | 'isClosed'>
  size?: ComponentProps<typeof Badge>['size']
  className?: string
}

/** «Гаряча» і «Вакансію закрито». Без жодного бейджа нічого не рендерить */
export function VacancyBadges({ vacancy, size, className }: VacancyBadgesProps) {
  if (!vacancy.isHot && !vacancy.isClosed) return null

  return (
    <div className={cx('flex flex-wrap gap-2', className)}>
      {vacancy.isHot && (
        <Badge variant="hot" size={size}>
          Гаряча
        </Badge>
      )}
      {vacancy.isClosed && (
        <Badge variant="closed" size={size}>
          Вакансію закрито
        </Badge>
      )}
    </div>
  )
}
