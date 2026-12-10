import { Outlet, ScrollRestoration } from 'react-router'

import { NotificationsProvider } from '@/shared/ui/NotificationsProvider'
import { PageContainer } from '@/shared/ui/PageContainer'

import { SiteHeader } from './SiteHeader'

export function RootLayout() {
  return (
    <NotificationsProvider>
      <SiteHeader />
      <PageContainer>
        <Outlet />
      </PageContainer>
      <ScrollRestoration />
    </NotificationsProvider>
  )
}
