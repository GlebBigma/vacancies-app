import type { ReactNode, Ref } from 'react'

type StatusMessageProps = {
  title: string
  description?: ReactNode
  action?: ReactNode
  /** alert для помилок, щоб скрінрідер оголосив їх одразу; status для решти станів */
  role?: 'alert' | 'status'
  /** 1, коли повідомлення замінює всю сторінку, як 404; 2, коли воно стоїть під заголовком сторінки */
  headingLevel?: 1 | 2
  /** Для сторінки, яка переносить фокус на заголовок. Тоді він фокусований, але без рамки */
  headingRef?: Ref<HTMLHeadingElement>
}

export function StatusMessage({
  title,
  description,
  action,
  role = 'status',
  headingLevel = 2,
  headingRef,
}: StatusMessageProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'

  return (
    <div
      role={role}
      className="flex flex-col items-center gap-3 rounded-16 border border-line bg-surface px-6 py-10 text-center"
    >
      <Heading
        ref={headingRef}
        tabIndex={headingRef ? -1 : undefined}
        className="text-20 font-semibold outline-none"
      >
        {title}
      </Heading>
      {description && <p className="max-w-md text-muted">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
