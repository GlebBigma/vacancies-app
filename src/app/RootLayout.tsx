import { Outlet, ScrollRestoration } from 'react-router'

import { PageContainer } from '@/shared/ui/PageContainer'

export function RootLayout() {
  return (
    <>
      <PageContainer>
        <Outlet />
      </PageContainer>
      <ScrollRestoration />
    </>
  )
}
