import { PageContainer } from '@/shared/ui/PageContainer'

/** Видно при першому відкритті лінивої сторінки, наприклад /vacancies/1001, поки вантажиться її код */
export function RouteHydrateFallback() {
  return (
    <PageContainer aria-busy="true">
      <p className="sr-only" role="status">
        Завантаження сторінки
      </p>
    </PageContainer>
  )
}
