import type { ComponentProps } from 'react'

export function PageContainer(props: ComponentProps<'main'>) {
  return <main className="mx-auto max-w-320 px-4 py-6 md:p-10" {...props} />
}
