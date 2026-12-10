import { MapPin } from 'lucide-react'
import { useId, type ReactNode, type Ref } from 'react'

import { Badge } from '@/shared/ui/Badge'
import { TagList } from '@/shared/ui/TagList'

import type { Vacancy } from '../api/schemas'
import { formatFullDate } from '../lib/format-date'
import { toParagraphs } from '../lib/format-description'
import { formatLocation } from '../lib/format-location'
import { formatSalary } from '../lib/format-salary'
import { CompanyLogo } from './CompanyLogo'

type VacancyDetailsProps = {
  vacancy: Vacancy
  /** Кнопка в шапці, наприклад «Зберегти» */
  action?: ReactNode
  /** Сторінка переносить фокус на назву після переходу */
  titleRef?: Ref<HTMLHeadingElement>
}

export function VacancyDetails({ vacancy, action, titleRef }: VacancyDetailsProps) {
  const titleId = useId()
  const descriptionId = useId()
  const location = formatLocation(vacancy.city, vacancy.remote)
  const salary = formatSalary(vacancy.salary)
  const hasBadges = vacancy.isHot || vacancy.isClosed

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-5 rounded-20 border border-line bg-surface p-5 md:gap-6 md:rounded-16 md:p-8"
    >
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:gap-5">
        <div className="flex min-w-0 gap-4 md:flex-1">
          <CompanyLogo name={vacancy.company.name} logo={vacancy.company.logo} size="details" />
          <div className="flex min-w-0 flex-col gap-1.5">
            {/* tabIndex і outline-none: фокус сюди ставить лише сторінка, рамка не потрібна */}
            <h1
              ref={titleRef}
              id={titleId}
              tabIndex={-1}
              className="text-22 font-semibold wrap-break-word outline-none md:text-28"
            >
              {vacancy.title}
            </h1>
            <p className="text-15 wrap-break-word text-muted md:text-16/5.5">
              {vacancy.company.name}
            </p>
            {hasBadges && (
              <div className="flex flex-wrap gap-2">
                {vacancy.isHot && (
                  <Badge variant="hot" size="details">
                    Гаряча
                  </Badge>
                )}
                {vacancy.isClosed && (
                  <Badge variant="closed" size="details">
                    Вакансію закрито
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
        {action && <div className="md:shrink-0">{action}</div>}
      </header>

      <hr className="border-divider" />

      <dl className="flex flex-col gap-4 md:flex-row md:flex-wrap md:gap-x-12">
        {location && (
          <Fact label="Місто">
            <MapPin size={16} aria-hidden="true" className="shrink-0" />
            {location}
          </Fact>
        )}
        {salary && <Fact label="Зарплата">{salary}</Fact>}
        <Fact label="Опубліковано">
          <time dateTime={vacancy.publishedAt}>{formatFullDate(vacancy.publishedAt)}</time>
        </Fact>
      </dl>

      <TagList tags={vacancy.tags} />

      <hr className="border-divider" />

      <section aria-labelledby={descriptionId} className="flex max-w-190 flex-col gap-3">
        <h2 id={descriptionId} className="text-20 font-semibold">
          Опис вакансії
        </h2>
        {toParagraphs(vacancy.description).map((paragraph, index) => (
          // Абзаци не змінюють порядок і не мають власних id, тож індекс як ключ безпечний
          <p key={index} className="text-16/6.5 wrap-break-word">
            {paragraph}
          </p>
        ))}
      </section>
    </article>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-13 text-muted">{label}</dt>
      <dd className="flex items-center gap-1 text-15 font-semibold">{children}</dd>
    </div>
  )
}
