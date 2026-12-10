import type { ReactNode } from 'react'

import type { Vacancy } from '../api/schemas'
import type { ListLinkState } from '../lib/list-link-state'
import { VacancyCard } from './VacancyCard'
import { VacancyCardSkeleton } from './VacancyCardSkeleton'

type VacancyListProps = {
  vacancies: Vacancy[]
  /** Дія для кожної картки. Список не знає про збереження, кнопку передає сторінка */
  renderAction?: (vacancy: Vacancy) => ReactNode
  linkState?: ListLinkState
  onOpen?: (id: number) => void
}

export function VacancyList({ vacancies, renderAction, linkState, onOpen }: VacancyListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {vacancies.map((vacancy) => (
        <li key={vacancy.id}>
          <VacancyCard
            vacancy={vacancy}
            action={renderAction?.(vacancy)}
            linkState={linkState}
            onOpen={onOpen}
          />
        </li>
      ))}
    </ul>
  )
}

const SKELETON_COUNT = 4

export function VacancyListSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <VacancyCardSkeleton key={index} />
      ))}
    </div>
  )
}
