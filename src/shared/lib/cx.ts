/**
 * Склеює класи без clsx і tailwind-merge, бо умовних класів мало. Конфлікти утиліт не
 * розв'язуються: `className` з такою ж властивістю, як у базових класах, не перевизначить їх надійно.
 */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}
