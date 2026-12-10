import { StatusMessage } from '@/shared/ui/StatusMessage'
import { TextLink } from '@/shared/ui/TextLink'

export function NotFoundPage() {
  return (
    <>
      <title>Сторінку не знайдено</title>
      <StatusMessage
        headingLevel={1}
        title="Сторінку не знайдено"
        description="Можливо, посилання застаріло або в адресі помилка."
        action={<TextLink to="/">До списку вакансій</TextLink>}
      />
    </>
  )
}
