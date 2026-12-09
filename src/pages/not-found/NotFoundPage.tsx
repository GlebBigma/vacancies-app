import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <>
      <h1 className="text-28 font-semibold">Сторінку не знайдено</h1>
      <p className="mt-2 text-muted">Можливо, посилання застаріло або в адресі помилка.</p>
      <Link to="/" className="mt-4 inline-block text-15/6 font-semibold text-link">
        До списку вакансій
      </Link>
    </>
  )
}
