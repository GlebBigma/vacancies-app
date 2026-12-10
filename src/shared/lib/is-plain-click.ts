import type { MouseEvent } from 'react'

/**
 * Звичайний клік лівою кнопкою. З Cmd, Ctrl, Shift чи Alt браузер відкриває посилання в новій
 * вкладці або вікні, і поточна сторінка не змінюється: переносити фокус чи перехоплювати перехід не треба.
 */
export function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}
