import { z } from 'zod'

export const citySchema = z.object({
  id: z.number().int(),
  name: z.string(),
})

export const vacancySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  company: z.object({
    name: z.string(),
    // Рядок, а не z.url(): некоректне значення в одній вакансії не повинно валити parse усього списку
    logo: z.string().nullable(),
  }),
  city: citySchema.nullable(),
  salary: z
    .object({
      from: z.number().optional(),
      to: z.number().optional(),
    })
    .nullable(),
  remote: z.boolean(),
  tags: z.array(z.string()),
  description: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  isHot: z.boolean(),
  isClosed: z.boolean(),
  isFavorite: z.boolean(),
})

export const vacanciesPageSchema = z.object({
  items: z.array(vacancySchema),
  total: z.number().int(),
  page: z.number().int(),
  pages: z.number().int(),
})

export const citiesSchema = z.array(citySchema)

export type City = z.infer<typeof citySchema>
export type Vacancy = z.infer<typeof vacancySchema>
export type VacanciesPage = z.infer<typeof vacanciesPageSchema>
