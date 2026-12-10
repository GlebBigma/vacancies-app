import { Link, type LinkProps } from 'react-router'

import { buttonStyles, type ButtonVariant } from './button-styles'

type ButtonLinkProps = LinkProps & {
  variant?: ButtonVariant
}

/** Перехід, що виглядає як кнопка. Семантично це посилання: його можна відкрити в новій вкладці */
export function ButtonLink({ variant = 'primary', className, ...props }: ButtonLinkProps) {
  return <Link className={buttonStyles(variant, className)} {...props} />
}
