import { Link, useParams } from 'react-router'

// TODO: деталі вакансії з описом і кнопкою збереження
export function VacancyPage() {
  const { id } = useParams()

  return (
    <>
      <Link to="/" className="text-15/6 font-semibold text-link">
        До списку вакансій
      </Link>
      <h1 className="mt-6 text-28 font-semibold">Вакансія {id}</h1>
    </>
  )
}
