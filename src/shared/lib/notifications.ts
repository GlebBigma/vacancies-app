import { createContext, useContext } from 'react'

export type Notify = (message: string) => void

export const NotifyContext = createContext<Notify | null>(null)

/** Показує коротке повідомлення внизу екрана, наприклад про помилку збереження */
export function useNotify(): Notify {
  const notify = useContext(NotifyContext)
  if (!notify) {
    throw new Error('useNotify працює лише всередині NotificationsProvider')
  }
  return notify
}
