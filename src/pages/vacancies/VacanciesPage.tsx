import { useVacancies } from '@/features/vacancies/api/queries'
import type { VacanciesParams } from '@/features/vacancies/api/vacancies-api'
import { VacancyList, VacancyListSkeleton } from '@/features/vacancies/components/VacancyList'
import { formatVacanciesFound } from '@/features/vacancies/lib/format-count'
import { Button } from '@/shared/ui/Button'
import { Skeleton } from '@/shared/ui/Skeleton'
import { StatusMessage } from '@/shared/ui/StatusMessage'

// TODO: параметри пошуку, фільтрів і сторінки з URL
const params: VacanciesParams = {}

export function VacanciesPage() {
  const { data, isPending, isError, refetch } = useVacancies(params)
  const foundText = data ? formatVacanciesFound(data.total) : undefined

  return (
    <div className="flex flex-col gap-6">
      <title>Вакансії</title>

      {/* Поки вантажимо, h1 лишається для навігації скрінрідером по заголовках, а видно скелетон */}
      {isPending ? (
        <h1>
          <span className="sr-only">Вакансії</span>
          <Skeleton className="h-8.5 w-72 max-w-full" />
        </h1>
      ) : (
        <h1 className="text-28 font-semibold">{foundText ?? 'Вакансії'}</h1>
      )}

      {/* Live-регіон існує постійно: скрінрідери надійно оголошують зміну тексту в ньому,
          а не появу нового елемента з role="status" */}
      <p role="status" className="sr-only">
        {isPending ? 'Завантаження вакансій' : foundText}
      </p>

      {isPending && <VacancyListSkeleton />}

      {/* Помилку показуємо, лише коли нема чого показати. Якщо фонове оновлення впало, лишаємо старі дані */}
      {isError && !data && (
        <StatusMessage
          role="alert"
          title="Не вдалося завантажити вакансії"
          description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
          action={<Button onClick={() => void refetch()}>Спробувати ще</Button>}
        />
      )}

      {data && data.total === 0 && (
        <StatusMessage
          title="Вакансій не знайдено"
          description="Спробуйте змінити запит або прибрати частину фільтрів."
        />
      )}

      {data && data.items.length > 0 && <VacancyList vacancies={data.items} />}
    </div>
  )
}
