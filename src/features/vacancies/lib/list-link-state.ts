import { z } from 'zod'

/**
 * Стан, який картка передає в посиланні на вакансію. За ним сторінка вакансії знає, що прийшли
 * зі списку, і «До списку вакансій» повертає назад в історії: з тими самими фільтрами і прокруткою.
 * location.state приходить як unknown, тож тип дає схема, а не as. listSearch має бути саме
 * рядком запиту: з ним збирається адреса посилання.
 */
const listLinkStateSchema = z.object({
  listSearch: z.union([z.literal(''), z.string().startsWith('?')]),
})

export type ListLinkState = z.infer<typeof listLinkStateSchema>

export function parseListLinkState(state: unknown): ListLinkState | undefined {
  const result = listLinkStateSchema.safeParse(state)
  return result.success ? result.data : undefined
}
