import { useState } from 'react'

import { cx } from '@/shared/lib/cx'

import { getLogoBackground, getLogoLetter } from '../lib/company-logo-fallback'

const SIZES = {
  card: 'size-12 rounded-10 text-20/6.5 md:size-14 md:text-22/6.5',
  details: 'size-14 rounded-12 text-24 md:size-18 md:text-28/9.75',
} as const

type CompanyLogoProps = {
  name: string
  logo: string | null
  size: keyof typeof SIZES
  className?: string
}

/**
 * Логотип компанії, а якщо його немає або він не завантажився, перша літера на кольоровому фоні.
 * alt порожній, бо назва компанії завжди стоїть поруч текстом.
 */
export function CompanyLogo({ name, logo, size, className }: CompanyLogoProps) {
  // Зберігаємо адресу, що не завантажилась, а не прапорець: коли logo зміниться, нова адреса спробує
  // завантажитись без скидання стану в useEffect
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const base = cx('shrink-0', SIZES[size], className)

  if (logo && logo !== failedSrc) {
    return (
      <img
        src={logo}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => {
          setFailedSrc(logo)
        }}
        className={cx(base, 'border border-divider bg-white object-contain')}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={cx(
        base,
        'flex items-center justify-center font-semibold text-white',
        getLogoBackground(name),
      )}
    >
      {getLogoLetter(name)}
    </span>
  )
}
