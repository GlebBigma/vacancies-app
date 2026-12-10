import { ArrowLeft } from 'lucide-react'
import { useRef } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'

import { useVacancy, useVacancyFromLists } from '@/features/vacancies/api/queries'
import { FavoriteTextButton } from '@/features/vacancies/components/FavoriteButtons'
import { VacancyDetails } from '@/features/vacancies/components/VacancyDetails'
import { VacancyDetailsSkeleton } from '@/features/vacancies/components/VacancyDetailsSkeleton'
import { parseListLinkState } from '@/features/vacancies/lib/list-link-state'
import { parseVacancyId } from '@/features/vacancies/lib/vacancy-path'
import { ApiError } from '@/shared/lib/http'
import { isPlainClick } from '@/shared/lib/is-plain-click'
import { useFocusWhenLost } from '@/shared/lib/use-focus-when-lost'
import { Button } from '@/shared/ui/Button'
import { StatusMessage } from '@/shared/ui/StatusMessage'
import { TextLink } from '@/shared/ui/TextLink'

export function VacancyPage() {
  const id = parseVacancyId(useParams().id)

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <BackToListLink />
      {/* key: при переході між вакансіями стан сторінки і фокус починаються заново */}
      {id === undefined ? <VacancyNotFound /> : <VacancyContent key={id} id={id} />}
    </div>
  )
}

function VacancyContent({ id }: { id: number }) {
  const { data, isPending, isError, error, refetch } = useVacancy(id)
  const listCopy = useVacancyFromLists(id)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const isNotFound = error instanceof ApiError && error.status === 404
  // placeholderData зникає, щойно запит завершився помилкою. Якщо вакансію вже показали зі списку,
  // лишаємо її, як і список при невдалому фоновому оновленні. 404 означає, що вакансію видалили:
  // тоді не показуємо ні копію, ні дані в кеші, бо їх міг записати туди клік по сердечку
  const vacancy = isNotFound ? undefined : (data ?? (isError ? listCopy : undefined))

  // Посилання в списку чи кнопка повтору, на яких був фокус, зникли. Переносимо фокус на назву:
  // скрінрідер її прочитає, а Tab поведе далі по вакансії
  useFocusWhenLost(titleRef, vacancy !== undefined)

  return (
    <>
      {/* Live-регіон існує постійно: скрінрідери надійно оголошують зміну тексту в ньому */}
      <p role="status" className="sr-only">
        {!vacancy && isPending ? 'Завантаження вакансії' : ''}
      </p>
      {vacancy ? (
        <>
          <title>{`${vacancy.title} · ${vacancy.company.name}`}</title>
          <VacancyDetails
            vacancy={vacancy}
            titleRef={titleRef}
            action={<FavoriteTextButton vacancy={vacancy} />}
          />
        </>
      ) : isPending ? (
        <>
          <title>Вакансія</title>
          {/* Поки вантажимо, заголовок лишається для навігації скрінрідером, а видно скелетон */}
          <h1 className="sr-only">Вакансія</h1>
          <VacancyDetailsSkeleton />
        </>
      ) : isNotFound ? (
        <VacancyNotFound />
      ) : (
        <>
          <title>Вакансія</title>
          <StatusMessage
            role="alert"
            headingLevel={1}
            title="Не вдалося завантажити вакансію"
            description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
            action={<Button onClick={() => void refetch()}>Спробувати ще</Button>}
          />
        </>
      )}
    </>
  )
}

function VacancyNotFound() {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Якщо вакансію показали зі списку, а API відповів 404, назва, на якій був фокус, зникла
  useFocusWhenLost(headingRef)

  return (
    <>
      <title>Вакансію не знайдено</title>
      <StatusMessage
        headingLevel={1}
        headingRef={headingRef}
        title="Вакансію не знайдено"
        description="Можливо, її видалили або в посиланні помилка."
      />
    </>
  )
}

function BackToListLink() {
  const location = useLocation()
  const navigate = useNavigate()
  const fromList = parseListLinkState(location.state)

  return (
    <TextLink
      to={{ pathname: '/', search: fromList?.listSearch ?? '' }}
      onClick={(event) => {
        // Прийшли зі списку: повертаємось назад в історії. Так список відновить фільтри, а поки
        // він є в кеші, ще й прокрутку. Звичайний перехід додав би новий запис і показав список згори
        if (fromList && isPlainClick(event)) {
          event.preventDefault()
          void navigate(-1)
        }
      }}
      className="flex w-fit items-center gap-1.5"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
      До списку вакансій
    </TextLink>
  )
}
