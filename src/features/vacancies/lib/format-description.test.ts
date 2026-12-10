import { describe, expect, it } from 'vitest'

import { toParagraphs } from './format-description'

describe('toParagraphs', () => {
  it('splits the description by line breaks', () => {
    expect(toParagraphs('Перший абзац.\nДругий абзац.')).toEqual(['Перший абзац.', 'Другий абзац.'])
  })

  it('drops empty lines and surrounding spaces', () => {
    expect(toParagraphs('  Перший.\n\n \nДругий.  \n')).toEqual(['Перший.', 'Другий.'])
  })

  it('keeps a description without line breaks as one paragraph', () => {
    expect(toParagraphs('Один абзац.')).toEqual(['Один абзац.'])
  })
})
