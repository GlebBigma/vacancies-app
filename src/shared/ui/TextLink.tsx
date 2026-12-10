import { Link, type LinkProps } from 'react-router'

import { cx } from '@/shared/lib/cx'

/** Текстове посилання з макета, як «До списку вакансій» */
export function TextLink({ className, ...props }: LinkProps) {
  return (
    <Link
      className={cx('text-15/6 font-semibold text-link hover:underline', className)}
      {...props}
    />
  )
}
