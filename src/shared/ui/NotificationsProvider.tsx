import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { cx } from '@/shared/lib/cx'
import { NotifyContext } from '@/shared/lib/notifications'

/**
 * Одне повідомлення за раз: нове замінює попереднє. Само воно не зникає, лише кнопкою «Закрити»:
 * зараз це тільки помилки, а помилку людина має встигнути прочитати (WCAG 2.2.1).
 *
 * Live-регіон існує постійно, тож скрінрідер оголошує текст, щойно він з'являється. У регіоні лише
 * текст, без кнопки закриття. aria-live="assertive", а не role="alert": так повідомлення не
 * змішується з помилками самої сторінки, які мають role="alert".
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)

  return (
    <NotifyContext value={setMessage}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-30 flex justify-center">
        <div
          className={cx(
            'flex max-w-md items-start gap-3',
            message &&
              'pointer-events-auto rounded-10 bg-ink py-3 pr-2 pl-4 text-15 text-white shadow-lg',
          )}
        >
          <p aria-live="assertive" className="py-0.5">
            {message}
          </p>
          {message && (
            <button
              type="button"
              aria-label="Закрити повідомлення"
              onClick={() => setMessage(null)}
              // Загальна рамка фокуса кольору link на фоні ink дає лише 2.7:1
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-5 hover:bg-white/10 focus-visible:outline-white"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </NotifyContext>
  )
}
