import { Outlet, ScrollRestoration } from 'react-router'

import { NotificationsProvider } from '@/shared/ui/NotificationsProvider'
import { PageContainer } from '@/shared/ui/PageContainer'

export function RootLayout() {
  return (
    <NotificationsProvider>
      <PageContainer>
        <Outlet />
      </PageContainer>
      <ScrollRestoration />
    </NotificationsProvider>
  )
}
