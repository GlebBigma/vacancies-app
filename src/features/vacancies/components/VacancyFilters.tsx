import { zodResolver } from '@hookform/resolvers/zod'
import { Search, X } from 'lucide-react'
import { useId, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'

import { cx } from '@/shared/lib/cx'
import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { Input } from '@/shared/ui/Input'
import { Select, type SelectOption } from '@/shared/ui/Select'

import type { City } from '../api/schemas'
import { filtersFormSchema, toFiltersFormValues } from '../lib/filters-form'
import { hasFilters, type VacanciesParams } from '../lib/vacancies-params'

type VacancyFiltersProps = {
  /** Застосовані фільтри з URL */
  params: VacanciesParams
  /** undefined, поки міста вантажаться або якщо запит не вдався */
  cities: City[] | undefined
  isCitiesError: boolean
  /** Отримує фільтри без номера сторінки: новий пошук починається з першої */
  onSubmit: (params: VacanciesParams) => void
  /** Прибирає всі застосовані фільтри. Кнопка видна, лише коли фільтри є */
  onReset: () => void
}

export function VacancyFilters({
  params,
  cities,
  isCitiesError,
  onSubmit,
  onReset,
}: VacancyFiltersProps) {
  const id = useId()
  const salaryErrorId = `${id}-salary-error`

  // values, а не defaultValues: після «Назад» у браузері форма має показати фільтри з URL.
  // RHF порівнює values за вмістом, тож перехід на іншу сторінку списку не стирає те,
  // що користувач уже ввів, але ще не застосував
  const values = useMemo(() => toFiltersFormValues(params), [params])
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(filtersFormSchema), values })

  return (
    <form
      role="search"
      aria-label="Пошук вакансій"
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-start"
    >
      {/* З lg поля в одному рядку і ростуть у пропорції ширин з макета 523 : 200 : 200. На 1280
          це рівно макет, а на вужчому екрані чи з кнопкою скидання звужуються всі три разом.
          На md пошук займає окремий рядок, а місто і зарплата ділять другий порівну */}
      <div className="md:basis-full lg:min-w-0 lg:grow-523 lg:basis-0">
        <label htmlFor={`${id}-q`} className="sr-only">
          Посада або компанія
        </label>
        <Input
          id={`${id}-q`}
          type="search"
          placeholder="Посада або компанія"
          enterKeyHint="search"
          autoComplete="off"
          icon={<Search className="size-6" aria-hidden="true" />}
          {...register('q')}
        />
      </div>

      <div className="md:min-w-0 md:flex-1 lg:grow-200">
        <label htmlFor={`${id}-city`} className="sr-only">
          Місто
        </label>
        {/* Controller, а не register: керований select обирає потрібний пункт і тоді,
            коли міста приходять пізніше за значення з URL */}
        <Controller
          control={control}
          name="city"
          render={({ field }) => (
            <Select
              id={`${id}-city`}
              options={getCityOptions(field.value, cities, isCitiesError)}
              {...field}
            />
          )}
        />
      </div>

      <div className="md:min-w-0 md:flex-1 lg:grow-200">
        <label htmlFor={`${id}-salary`} className="sr-only">
          Зарплата від, грн
        </label>
        <Input
          id={`${id}-salary`}
          inputMode="numeric"
          placeholder="Зарплата від"
          autoComplete="off"
          aria-invalid={errors.salaryFrom ? true : undefined}
          aria-describedby={errors.salaryFrom ? salaryErrorId : undefined}
          {...register('salaryFrom')}
        />
        {errors.salaryFrom && (
          <p id={salaryErrorId} className="mt-1 text-13 text-error">
            {errors.salaryFrom.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3.75 md:flex-row md:items-center">
        <div className="flex h-11 items-center gap-2">
          <Checkbox id={`${id}-remote`} {...register('remote')} />
          <label htmlFor={`${id}-remote`} className="cursor-pointer">
            Віддалено
          </label>
        </div>
        <Button type="submit" className="w-full md:w-auto">
          Знайти
        </Button>
        {hasFilters(params) && (
          // На мобільному під «Знайти» є місце для тексту. З md кнопка квадратна, як сердечко
          // і стрілки пагінації, щоб не забирати ширину в поля. Назва та сама на будь-якій ширині
          <button
            type="button"
            onClick={onReset}
            title="Скинути фільтри"
            className={cx(
              'flex h-11 cursor-pointer items-center justify-center gap-1.5',
              'text-15/6 font-semibold text-link hover:underline',
              'md:w-11 md:shrink-0 md:rounded-10 md:border md:border-line md:bg-surface md:text-ink md:hover:border-ink',
            )}
          >
            <X className="size-5 md:size-6" aria-hidden="true" />
            <span className="md:sr-only">Скинути фільтри</span>
          </button>
        )}
      </div>
    </form>
  )
}

function getCityOptions(
  selected: string,
  cities: City[] | undefined,
  isCitiesError: boolean,
): SelectOption[] {
  const options = [
    { value: '', label: 'Усі міста' },
    ...(cities ?? []).map((city) => ({ value: String(city.id), label: city.name })),
  ]

  // Без цього пункту браузер показав би «Усі міста», хоча фільтр за містом з URL діє:
  // список міст ще вантажиться, не завантажився або API такого міста не знає
  if (selected !== '' && !options.some((option) => option.value === selected)) {
    options.push({ value: selected, label: getUnlistedCityLabel(cities, isCitiesError) })
  }

  return options
}

function getUnlistedCityLabel(cities: City[] | undefined, isCitiesError: boolean): string {
  if (cities) return 'Невідоме місто'
  return isCitiesError ? 'Міста не завантажились' : 'Завантаження…'
}
