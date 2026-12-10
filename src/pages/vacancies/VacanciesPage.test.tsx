import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { api } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

describe('VacanciesPage', () => {
  it('shows the number of vacancies and the list', async () => {
    renderApp('/')

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження вакансій')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Знайдено 5 вакансій' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(5)
    expect(screen.getByRole('status')).toHaveTextContent('Знайдено 5 вакансій')
  })

  it('links the whole card to the vacancy page', async () => {
    renderApp('/')

    const link = await screen.findByRole('link', { name: 'Frontend-розробник (Junior)' })
    expect(link).toHaveAttribute('href', '/vacancies/1001')
  })

  it('shows badges, salary and location of a vacancy', async () => {
    renderApp('/')

    const hot = await screen.findByRole('article', { name: 'Frontend-розробник (Junior)' })
    expect(within(hot).getByText('Гаряча')).toBeInTheDocument()
    expect(within(hot).getByText('Київ · Віддалено')).toBeInTheDocument()
    expect(
      within(hot).getByText('25 000 – 35 000 грн', { normalizer: normalizeSpaces }),
    ).toBeInTheDocument()

    const closed = screen.getByRole('article', { name: 'Адміністратор готелю' })
    expect(within(closed).getByText('Вакансію закрито')).toBeInTheDocument()
    expect(
      within(closed).getByText('до 19 000 грн', { normalizer: normalizeSpaces }),
    ).toBeInTheDocument()

    const withoutSalary = screen.getByRole('article', { name: 'Бухгалтер' })
    expect(within(withoutSalary).queryByText(/грн/)).not.toBeInTheDocument()
  })

  it('shows an error and loads the list again on retry', async () => {
    server.use(
      http.get(api('/vacancies'), () => HttpResponse.json({ message: 'Error' }, { status: 500 }), {
        once: true,
      }),
    )
    const { user } = renderApp('/')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити вакансії')

    await user.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Знайдено 5 вакансій' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the list when a background refetch fails', async () => {
    const { queryClient } = renderApp('/')
    await screen.findByRole('heading', { level: 1, name: 'Знайдено 5 вакансій' })

    server.use(
      http.get(api('/vacancies'), () => HttpResponse.json({ message: 'Error' }, { status: 500 })),
    )
    await queryClient.refetchQueries()

    expect(screen.getAllByRole('article')).toHaveLength(5)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows an empty state when nothing is found', async () => {
    server.use(
      http.get(api('/vacancies'), () =>
        HttpResponse.json({ items: [], total: 0, page: 1, pages: 0 }),
      ),
    )
    renderApp('/')

    expect(await screen.findByText('Вакансій не знайдено')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Знайдено 0 вакансій' }),
    ).toBeInTheDocument()
  })
})

function normalizeSpaces(text: string) {
  return text.replaceAll('\u00a0', ' ').trim()
}
