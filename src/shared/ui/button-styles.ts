import { cx } from '@/shared/lib/cx'

const VARIANTS = {
  primary: 'bg-accent text-white hover:bg-accent-strong',
  secondary: 'border border-line bg-surface text-ink hover:border-ink',
} as const

export type ButtonVariant = keyof typeof VARIANTS

/** Спільні стилі для <button> і посилання, що виглядає як кнопка */
export function buttonStyles(variant: ButtonVariant, className?: string) {
  return cx(
    'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-10 px-6 text-16 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant],
    className,
  )
}
