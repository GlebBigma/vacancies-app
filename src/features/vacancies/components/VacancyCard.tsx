import { MapPin } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'

import { cx } from '@/shared/lib/cx'
import { isPlainClick } from '@/shared/lib/is-plain-click'
import { Badge } from '@/shared/ui/Badge'
import { TagList } from '@/shared/ui/TagList'

import type { Vacancy } from '../api/schemas'
import { formatRelativeDate } from '../lib/format-date'
import { formatLocation } from '../lib/format-location'
import { formatSalary } from '../lib/format-salary'
import type { ListLinkState } from '../lib/list-link-state'
import { getVacancyPath } from '../lib/vacancy-path'
import { CompanyLogo } from './CompanyLogo'

type VacancyCardProps = {
  vacancy: Vacancy
  /** Кнопка в картці, наприклад «зберегти» */
  action?: ReactNode
  /** Передається в історію разом з переходом, щоб сторінка вакансії могла повернути до списку */
  linkState?: ListLinkState
  /** Звичайний клік по картці. Cmd/Ctrl+клік відкриває нову вкладку і сюди не потрапляє */
  onOpen?: (id: number) => void
}

/*
 * Одна розмітка на два макети. На мобільному картка є сіткою, а обгортки з `contents` випадають
 * з розкладки, і їхні діти шикуються в сітці в порядку мобільного макета. З md ті самі обгортки
 * стають flex-контейнерами десктопного макета. Відступи між рядками сітки задає mt-*, бо в макеті
 * вони різні, а gap у сітці один.
 *
 * Картка клікабельна через розтягнуте посилання: ::after посилання на заголовку накриває її всю,
 * і фокус теж малюємо на ::after, щоб рамка обводила картку, а не лише заголовок.
 * Кнопка всередині <a> була б невалідним HTML, тому вона лежить поруч і вище за z-index.
 */
export function VacancyCard({ vacancy, action, linkState, onOpen }: VacancyCardProps) {
  const titleId = useId()
  const location = formatLocation(vacancy.city, vacancy.remote)
  const salary = formatSalary(vacancy.salary)
  const hasBadges = vacancy.isHot || vacancy.isClosed

  return (
    <article
      aria-labelledby={titleId}
      // Праворуч відступ менший, ніж ліворуч: у макеті сердечко стоїть за 13 px від краю на мобільному
      // і за 17 px на десктопі
      className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 rounded-20 border border-line bg-surface p-4 pr-3 md:flex md:gap-4 md:rounded-16 md:py-5 md:pr-4 md:pl-6"
    >
      <CompanyLogo
        name={vacancy.company.name}
        logo={vacancy.company.logo}
        size="card"
        className="col-start-1 row-span-2 row-start-1 self-start"
      />

      <div className="contents md:flex md:min-w-0 md:flex-1 md:flex-col md:gap-2">
        <div className="contents md:flex md:flex-col md:gap-0.5">
          <div className="contents md:flex md:flex-wrap md:items-center md:gap-x-2.5 md:gap-y-1">
            <h2
              id={titleId}
              className="col-start-2 row-start-1 text-16/5.5 font-semibold wrap-break-word md:min-w-0 md:text-18"
            >
              <Link
                to={getVacancyPath(vacancy.id)}
                state={linkState}
                onClick={(event) => {
                  if (isPlainClick(event)) onOpen?.(vacancy.id)
                }}
                className={cx(
                  'hover:underline focus-visible:outline-none',
                  'after:absolute after:inset-0 after:rounded-20 md:after:rounded-16',
                  'focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-link',
                  vacancy.isClosed ? 'text-muted' : 'text-link',
                )}
              >
                {vacancy.title}
              </Link>
            </h2>

            {hasBadges && (
              <div className="col-span-full row-start-3 mt-3 flex flex-wrap gap-2 md:mt-0 md:gap-2.5">
                {vacancy.isHot && <Badge variant="hot">Гаряча</Badge>}
                {vacancy.isClosed && <Badge variant="closed">Вакансію закрито</Badge>}
              </div>
            )}
          </div>

          <p className="col-start-2 row-start-2 mt-0.5 text-14 wrap-break-word text-muted md:mt-0">
            {vacancy.company.name}
          </p>
        </div>

        {(location || salary) && (
          <div className="contents md:flex md:flex-wrap md:items-center md:gap-x-5">
            {location && (
              <p className="col-span-full mt-3 flex items-center gap-1 text-14 md:mt-0">
                <MapPin size={16} aria-hidden="true" className="shrink-0" />
                {location}
              </p>
            )}
            {salary && (
              <p
                className={cx(
                  'col-span-full mt-3 text-15 font-semibold md:mt-0',
                  vacancy.isClosed && 'text-muted',
                )}
              >
                {salary}
              </p>
            )}
          </div>
        )}

        <TagList tags={vacancy.tags} className="col-span-full mt-3 md:mt-0" />
      </div>

      <div className="contents md:flex md:shrink-0 md:flex-col md:items-end md:justify-between md:gap-2">
        {action && (
          <div className="relative z-10 col-start-3 row-span-2 row-start-1 self-start md:self-end">
            {action}
          </div>
        )}
        <time
          dateTime={vacancy.publishedAt}
          className="col-span-full mt-3 text-12 text-date md:mt-auto"
        >
          {formatRelativeDate(vacancy.publishedAt)}
        </time>
      </div>
    </article>
  )
}
