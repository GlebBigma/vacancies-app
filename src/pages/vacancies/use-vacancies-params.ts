import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import {
  parseVacanciesParams,
  serializeVacanciesParams,
  type VacanciesParams,
} from '@/features/vacancies/lib/vacancies-params'

/** Фільтри і номер сторінки живуть в URL: посиланням можна поділитися, а «Назад» повертає пошук */
export function useVacanciesParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = useMemo(() => parseVacanciesParams(searchParams), [searchParams])

  const setParams = useCallback(
    (next: VacanciesParams) => {
      const nextSearchParams = serializeVacanciesParams(next)
      // Повторний пошук з тими самими фільтрами не додає запис в історію, інакше «Назад» нічого б
      // не змінив. Порівнюємо з канонічною адресою: сирий URL може мати page=1 чи utm_source
      const replace = nextSearchParams.toString() === serializeVacanciesParams(params).toString()
      setSearchParams(nextSearchParams, { replace })
    },
    [params, setSearchParams],
  )

  return [params, setParams] as const
}

/** Адреса списку з цими параметрами для посилань: пагінації і скидання фільтрів */
export function toSearch(params: VacanciesParams) {
  return { search: serializeVacanciesParams(params).toString() }
}
