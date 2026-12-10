import { Link } from 'react-router'

import { PageContainer } from '@/shared/ui/PageContainer'
import { StatusMessage } from '@/shared/ui/StatusMessage'

// Ловить помилки рендера. Помилки запитів сторінки показують у себе, з кнопкою повтору
export function RouteError() {
  return (
    <PageContainer>
      <StatusMessage
        role="alert"
        headingLevel={1}
        title="Щось пішло не так"
        description="Спробуйте оновити сторінку або поверніться до списку вакансій."
        action={
          <Link to="/" className="text-15/6 font-semibold text-link hover:underline">
            До списку вакансій
          </Link>
        }
      />
    </PageContainer>
  )
}
