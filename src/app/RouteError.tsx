import { Link } from 'react-router'

import { PageContainer } from '@/shared/ui/PageContainer'

// Ловить помилки рендера. Помилки запитів сторінки показують у себе, з кнопкою повтору
export function RouteError() {
  return (
    <PageContainer>
      <h1 className="text-28 font-semibold">Щось пішло не так</h1>
      <p className="mt-2 text-muted">
        Спробуйте оновити сторінку або поверніться до списку вакансій.
      </p>
      <Link to="/" className="mt-4 inline-block text-15/6 font-semibold text-link">
        До списку вакансій
      </Link>
    </PageContainer>
  )
}
