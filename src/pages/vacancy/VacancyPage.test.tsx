import { act, screen, waitFor, within } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { vacancyKeys } from '@/features/vacancies/api/queries'
import { deferred } from '@/test/deferred'
import { api, findVacancy, notFound, serverError } from '@/test/handlers'
import { findHeading, preventNewTabNavigation, renderApp } from '@/test/render'
import { server } from '@/test/server'

/** Значення факту за підписом: «Місто», «Зарплата», «Опубліковано» */
function getFact(label: string) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling
}

describe('VacancyPage', () => {
  it('shows the vacancy with facts, tags and description', async () => {
    renderApp('/vacancies/1001')

    expect(await findHeading('Frontend-розробник (Junior)')).toBeInTheDocument()
    expect(document.title).toBe('Frontend-розробник (Junior) · Студія Піксель')

    const details = screen.getByRole('article', { name: 'Frontend-розробник (Junior)' })
    expect(within(details).getByText('Студія Піксель')).toBeInTheDocument()
    expect(within(details).getByText('Гаряча')).toBeInTheDocument()
    expect(getFact('Місто')).toHaveTextContent('Київ · Віддалено')
    // toHaveTextContent зводить нерозривні пробіли до звичайних, тож рядок пишемо зі звичайними
    expect(getFact('Зарплата')).toHaveTextContent(/^25 000 – 35 000 грн$/)
    expect(getFact('Опубліковано')).toHaveTextContent('9 грудня 2026')
    expect(
      within(within(details).getByRole('list', { name: 'Теги' }))
        .getAllByRole('listitem')
        .map((tag) => tag.textContent),
    ).toEqual(['HTML', 'CSS', 'JavaScript'])

    const description = within(details).getByRole('region', { name: 'Опис вакансії' })
    expect(
      within(description)
        .getAllByText(/./, { selector: 'p' })
        .map((paragraph) => paragraph.textContent),
    ).toEqual(['Шукаємо розробника в команду.', 'Наставник на перші три місяці.'])
  })

  it('leaves out the salary when there is none', async () => {
    renderApp('/vacancies/1003')

    await findHeading('Бухгалтер')
    expect(screen.queryByText('Зарплата', { selector: 'dt' })).not.toBeInTheDocument()
  })

  it('shows the closed badge', async () => {
    renderApp('/vacancies/1004')

    await findHeading('Адміністратор готелю')
    expect(screen.getByText('Вакансію закрито')).toBeInTheDocument()
  })

  it('shows "not found" for a missing vacancy', async () => {
    renderApp('/vacancies/99999')

    expect(await findHeading('Вакансію не знайдено')).toBeInTheDocument()
    expect(document.title).toBe('Вакансію не знайдено')
  })

  it('shows "not found" for an invalid id without a request', async () => {
    let requested = false
    server.use(
      http.get(api('/vacancies/:id'), () => {
        requested = true
        return notFound()
      }),
    )
    renderApp('/vacancies/abc')

    expect(await findHeading('Вакансію не знайдено')).toHaveFocus()
    expect(requested).toBe(false)
  })

  it('does not take focus away from the user while loading', async () => {
    const response = deferred()
    server.use(
      http.get(api('/vacancies/:id'), async ({ params }) => {
        await response.promise
        return HttpResponse.json(findVacancy(params.id))
      }),
    )
    const { user } = renderApp('/vacancies/1001')
    await screen.findByText('Завантаження вакансії')

    // Людина перейшла Tab-ом на посилання. Скільки разів натиснути Tab, залежить від шапки,
    // тож тест вимірює лише те, що його стосується: фокус уже не на body
    const back = screen.getByRole('link', { name: 'До списку вакансій' })
    for (let i = 0; i < 10 && document.activeElement !== back; i++) await user.tab()
    expect(back).toHaveFocus()

    response.resolve()
    await findHeading('Frontend-розробник (Junior)')
    expect(back).toHaveFocus()
  })

  it('shows an error and moves focus to the title after a successful retry', async () => {
    server.use(
      http.get(api('/vacancies/:id'), () => serverError(), {
        once: true,
      }),
    )
    const { user } = renderApp('/vacancies/1001')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити вакансію')
    await user.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

    expect(await findHeading('Frontend-розробник (Junior)')).toHaveFocus()
  })

  it('links back to the list when opened directly', async () => {
    renderApp('/vacancies/1001')
    await findHeading('Frontend-розробник (Junior)')

    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/')
  })
})

describe('VacancyPage: coming from the list', () => {
  it('shows the vacancy from the list cache before the request finishes', async () => {
    server.use(
      http.get(api('/vacancies/:id'), async () => {
        await delay('infinite')
      }),
    )
    const { user } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))

    expect(await findHeading('Бухгалтер')).toHaveFocus()
  })

  it('keeps the vacancy from the list when the request fails', async () => {
    server.use(http.get(api('/vacancies/:id'), () => serverError()))
    const { user, queryClient } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))
    await waitFor(() =>
      expect(queryClient.getQueryState(vacancyKeys.detail(1003))?.status).toBe('error'),
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Бухгалтер' })).toHaveFocus()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows "not found" when a vacancy from the list was deleted', async () => {
    server.use(http.get(api('/vacancies/:id'), () => notFound()))
    const { user } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))

    expect(await findHeading('Вакансію не знайдено')).toHaveFocus()
  })

  it('goes back to the same list with its filters', async () => {
    const search = `?${new URLSearchParams({ q: 'піксель' })}`
    const { user, router } = renderApp(`/${search}`)

    await user.click(await screen.findByRole('link', { name: 'Копірайтер' }))
    await findHeading('Копірайтер')
    const back = screen.getByRole('link', { name: 'До списку вакансій' })
    expect(back).toHaveAttribute('href', `/${search}`)

    await user.click(back)

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(router.state.historyAction).toBe('POP')
    expect(router.state.location.search).toBe(search)
    expect(await findHeading('Знайдено 2 вакансії')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Копірайтер' })).toHaveFocus()
  })

  it('returns focus to the card after the browser Back button', async () => {
    const { user, router } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))
    await findHeading('Бухгалтер')
    await act(() => router.navigate(-1))

    expect(await screen.findByRole('link', { name: 'Бухгалтер' })).toHaveFocus()
  })

  it('leaves Cmd+click on the back link to the browser', async () => {
    const { user, router } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))
    await findHeading('Бухгалтер')
    preventNewTabNavigation()
    await user.keyboard('{Meta>}')
    await user.click(screen.getByRole('link', { name: 'До списку вакансій' }))
    await user.keyboard('{/Meta}')

    expect(router.state.location.pathname).toBe('/vacancies/1003')
  })
})
