/** Опис приходить простим текстом, абзаци розділені \n. Порожні рядки між абзацами відкидаємо */
export function toParagraphs(description: string): string[] {
  return description
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}
