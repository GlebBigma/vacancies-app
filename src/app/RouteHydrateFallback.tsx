import { PageContainer } from '@/shared/ui/PageContainer'

// Показується при першому відкритті сторінки, чий код вантажиться ліниво, наприклад /vacancies/1001
export function RouteHydrateFallback() {
  return (
    <PageContainer aria-busy="true">
      <p className="sr-only" role="status">
        Завантаження сторінки
      </p>
    </PageContainer>
  )
}
