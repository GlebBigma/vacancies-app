import { Link } from 'react-router'

import { StatusMessage } from '@/shared/ui/StatusMessage'

export function NotFoundPage() {
  return (
    <>
      <title>Сторінку не знайдено</title>
      <StatusMessage
        headingLevel={1}
        title="Сторінку не знайдено"
        description="Можливо, посилання застаріло або в адресі помилка."
        action={
          <Link to="/" className="text-15/6 font-semibold text-link hover:underline">
            До списку вакансій
          </Link>
        }
      />
    </>
  )
}
