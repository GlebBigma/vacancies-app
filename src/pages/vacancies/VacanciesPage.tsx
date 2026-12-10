import { useRef } from 'react'
import { useLocation } from 'react-router'

import { useCities, useVacancies } from '@/features/vacancies/api/queries'
import { FavoriteIconButton } from '@/features/vacancies/components/FavoriteButtons'
import { VacancyFilters } from '@/features/vacancies/components/VacancyFilters'
import { VacancyList, VacancyListSkeleton } from '@/features/vacancies/components/VacancyList'
import { formatVacanciesFound } from '@/features/vacancies/lib/format-count'
import { hasFilters } from '@/features/vacancies/lib/vacancies-params'
import { cx } from '@/shared/lib/cx'
import { ApiError } from '@/shared/lib/http'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Pagination } from '@/shared/ui/Pagination'
import { Skeleton } from '@/shared/ui/Skeleton'
import { StatusMessage } from '@/shared/ui/StatusMessage'

import { rememberReturnFocus, useRestoreReturnFocus } from './return-focus'
import { toSearch, useVacanciesParams } from './use-vacancies-params'

export function VacanciesPage() {
  const [params, setParams] = useVacanciesParams()
  const location = useLocation()
  const { data, isPending, isPlaceholderData, isError, error, refetch } = useVacancies(params)
  const { data: cities, isError: isCitiesError } = useCities()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const isLoadingResults = isPending || isPlaceholderData
  const foundText = data ? formatVacanciesFound(data.total) : undefined
  const isEmpty = data?.total === 0
  const hasItems = data !== undefined && data.items.length > 0
  const hasPages = hasItems && data.pages > 1
  // Номер сторінки з URL більший за кількість сторінок: API віддає порожній items, але total > 0
  const isPageOutOfRange = data !== undefined && data.total > 0 && !hasItems
  // Помилку показуємо, лише коли даних немає. Якщо впало фонове оновлення, лишаємо старі дані
  const isLoadError = isError && data === undefined
  // Формат параметрів перевіряє схема URL, тож 422 означає місто, якого API не знає,
  // наприклад зі старого посилання
  const isUnknownCity = isLoadError && error instanceof ApiError && error.status === 422

  // Кнопка скидання, повтору чи переходу зникає після кліку, а посилання пагінації лишається внизу
  // прокрученої вгору сторінки. Тому фокус переносимо на заголовок, з якого починається новий список.
  // Не в поле пошуку: на телефоні це відкрило б клавіатуру
  const focusHeading = () => headingRef.current?.focus({ preventScroll: true })

  useRestoreReturnFocus(listRef, hasItems)

  return (
    <div className="flex flex-col gap-6">
      <title>Вакансії</title>

      {/* Рамку фокуса не малюємо: заголовок не інтерактивний, фокус на нього ставить лише focusHeading */}
      <h1 ref={headingRef} tabIndex={-1} className="text-28 font-semibold outline-none">
        {isPending ? (
          // Поки вантажимо, заголовок лишається для навігації скрінрідером, а видно скелетон
          <>
            <span className="sr-only">Вакансії</span>
            <Skeleton className="h-8.5 w-72 max-w-full" />
          </>
        ) : (
          (foundText ?? 'Вакансії')
        )}
      </h1>

      <VacancyFilters
        params={params}
        cities={cities}
        onSubmit={setParams}
        isCitiesError={isCitiesError}
        onReset={() => {
          setParams({})
          focusHeading()
        }}
      />

      {/* Live-регіон існує постійно: скрінрідери надійно оголошують зміну тексту в ньому,
          а не появу нового елемента з role="status" */}
      <p role="status" className="sr-only">
        {isLoadingResults
          ? 'Завантаження вакансій'
          : [
              foundText,
              hasPages && `сторінка ${data.page} з ${data.pages}`,
              isPageOutOfRange && `сторінки ${data.page} немає`,
            ]
              .filter(Boolean)
              .join(', ')}
      </p>

      {isPending && <VacancyListSkeleton />}

      {isUnknownCity && (
        <StatusMessage
          role="alert"
          title="Не вдалося застосувати фільтри"
          description="Посилання містить фільтр, якого більше немає."
          action={
            <ButtonLink to={toSearch({})} onClick={focusHeading}>
              Скинути фільтри
            </ButtonLink>
          }
        />
      )}

      {isLoadError && !isUnknownCity && (
        <StatusMessage
          role="alert"
          title="Не вдалося завантажити вакансії"
          description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
          action={
            <Button
              onClick={() => {
                void refetch()
                focusHeading()
              }}
            >
              Спробувати ще
            </Button>
          }
        />
      )}

      {isEmpty && (
        <StatusMessage
          title="Вакансій не знайдено"
          description="Спробуйте змінити запит або прибрати частину фільтрів."
          action={
            hasFilters(params) && (
              <ButtonLink to={toSearch({})} variant="secondary" onClick={focusHeading}>
                Скинути фільтри
              </ButtonLink>
            )
          }
        />
      )}

      {isPageOutOfRange && (
        <StatusMessage
          title="Такої сторінки немає"
          description={`Результати закінчуються на сторінці ${data.pages}.`}
          action={
            <ButtonLink to={toSearch({ ...params, page: 1 })} onClick={focusHeading}>
              До першої сторінки
            </ButtonLink>
          }
        />
      )}

      {hasItems && (
        // Поки вантажиться нова сторінка, видно попередню, але приглушено
        <div
          ref={listRef}
          aria-busy={isPlaceholderData}
          className={cx('transition-opacity', isPlaceholderData && 'opacity-60')}
        >
          <VacancyList
            vacancies={data.items}
            linkState={{ listSearch: location.search }}
            onOpen={rememberReturnFocus}
            renderAction={(vacancy) => <FavoriteIconButton vacancy={vacancy} />}
          />
        </div>
      )}

      {hasPages && (
        <Pagination
          page={data.page}
          pages={data.pages}
          getPageLink={(page) => toSearch({ ...params, page })}
          onNavigate={focusHeading}
        />
      )}
    </div>
  )
}
