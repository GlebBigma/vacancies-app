import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { Link, type To } from 'react-router'

import { cx } from '@/shared/lib/cx'
import { ELLIPSIS, getPaginationItems } from '@/shared/lib/pagination'

type PaginationProps = {
  page: number
  pages: number
  getPageLink: (page: number) => To
  /** Викликається під час переходу, наприклад щоб перенести фокус на початок списку */
  onNavigate?: () => void
}

const ITEM = 'flex size-11 items-center justify-center rounded-10'

/** Сторінки є посиланнями, а не кнопками: кожна має свою адресу, її можна відкрити в новій вкладці */
export function Pagination({ page, pages, getPageLink, onNavigate }: PaginationProps) {
  // Link викликає onClick і тоді, коли сторінку відкривають у новій вкладці через Cmd/Ctrl+клік.
  // Поточна сторінка при цьому не змінюється, тож і фокус переносити не треба
  const handleClick = (event: MouseEvent) => {
    const isPlainClick =
      event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
    if (isPlainClick) onNavigate?.()
  }

  return (
    <nav aria-label="Сторінки результатів">
      {/* Макет малює 4 сторінки з відступом 8px. Від п'яти сторінок разом зі стрілками пунктів сім
          (три крапки тієї ж ширини, що й номер), і в мобільні 343px вони вміщаються лише з відступом
          4px: 7 × 44 + 6 × 4 = 332. flex-wrap лишається на випадок екранів, вужчих за 375px */}
      <ul className={cx('flex flex-wrap justify-center', pages > 4 ? 'gap-1 sm:gap-2' : 'gap-2')}>
        <ArrowItem
          label="Попередня сторінка"
          to={page > 1 ? getPageLink(page - 1) : undefined}
          onClick={handleClick}
        >
          <ArrowLeft className="size-6" aria-hidden="true" />
        </ArrowItem>

        {getPaginationItems(page, pages).map((item, index) =>
          item === ELLIPSIS ? (
            // Три крапки лише візуальні: про пропуск скрінрідер дізнається з номерів сусідніх сторінок
            <li key={`ellipsis-${index}`} aria-hidden="true" className={ITEM}>
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                to={getPageLink(item)}
                onClick={item === page ? undefined : handleClick}
                aria-label={`Сторінка ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={cx(
                  ITEM,
                  item === page ? 'border-2 border-ink bg-surface' : 'hover:bg-surface',
                )}
              >
                {item}
              </Link>
            </li>
          ),
        )}

        <ArrowItem
          label="Наступна сторінка"
          to={page < pages ? getPageLink(page + 1) : undefined}
          onClick={handleClick}
        >
          <ArrowRight className="size-6" aria-hidden="true" />
        </ArrowItem>
      </ul>
    </nav>
  )
}

type ArrowItemProps = {
  label: string
  /** Без адреси стрілка неактивна: з першої сторінки назад іти нікуди */
  to: To | undefined
  onClick: (event: MouseEvent) => void
  children: ReactNode
}

function ArrowItem({ label, to, onClick, children }: ArrowItemProps) {
  if (to === undefined) {
    // Неактивну стрілку ховаємо від скрінрідера разом з пунктом списку, інакше він оголосить порожній пункт
    return (
      <li aria-hidden="true" className={cx(ITEM, 'opacity-40')}>
        {children}
      </li>
    )
  }

  return (
    <li>
      <Link to={to} onClick={onClick} aria-label={label} className={cx(ITEM, 'hover:bg-surface')}>
        {children}
      </Link>
    </li>
  )
}
