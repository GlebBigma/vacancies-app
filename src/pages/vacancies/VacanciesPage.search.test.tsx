import { act, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { createNumberedVacancies, createVacancy } from '@/test/fixtures'
import { api, db } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

function findHeading(name: string) {
  return screen.findByRole('heading', { level: 1, name })
}

function search(params: Record<string, string>) {
  return `?${new URLSearchParams(params)}`
}

describe('VacanciesPage: filters', () => {
  it('fills the form from the URL and applies the filters', async () => {
    renderApp(`/${search({ q: 'піксель', remote: '1' })}`)

    expect(await findHeading('Знайдено 2 вакансії')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue('піксель')
    expect(screen.getByRole('checkbox', { name: 'Віддалено' })).toBeChecked()
  })

  it('finds a typographic apostrophe typed as a keyboard one', async () => {
    db.vacancies.push(
      createVacancy({
        id: 1006,
        title: 'Фармацевт',
        company: { name: 'Аптека Здоров\u2019я поруч', logo: null },
      }),
    )
    const { router } = renderApp(`/${search({ q: "здоров'я" })}`)

    expect(await findHeading('Знайдено 1 вакансію')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Фармацевт' })).toBeInTheDocument()
    // В адресі лишається те, що ввела людина, апостроф міняється лише в запиті до API
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe("здоров'я")
  })

  it('ignores invalid parameters in the URL', async () => {
    // Фейковий API відповідає 422 на такі значення, тож тест упаде, якщо вони підуть у запит
    renderApp('/?page=abc&salaryFrom=-5&city=')

    expect(await findHeading('Знайдено 5 вакансій')).toBeInTheDocument()
  })

  it('searches on submit and starts from the first page', async () => {
    db.vacancies = createNumberedVacancies(25)
    const { user, router } = renderApp('/?page=2')
    await findHeading('Знайдено 25 вакансій')

    await user.type(screen.getByRole('searchbox', { name: 'Посада або компанія' }), 'Вакансія 1')
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(await findHeading('Знайдено 11 вакансій')).toBeInTheDocument()
    expect(router.state.location.search).toBe(search({ q: 'Вакансія 1' }))
  })

  it('filters by city', async () => {
    const { user, router } = renderApp('/')
    await findHeading('Знайдено 5 вакансій')

    const city = screen.getByRole('combobox', { name: 'Місто' })
    expect(city).toHaveDisplayValue('Усі міста')
    await user.selectOptions(city, await screen.findByRole('option', { name: 'Львів' }))
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(await findHeading('Знайдено 1 вакансію')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?city=2')
    expect(city).toHaveDisplayValue('Львів')
  })

  it('explains an invalid salary and does not search', async () => {
    const { user, router } = renderApp('/')
    await findHeading('Знайдено 5 вакансій')
    const salary = screen.getByRole('textbox', { name: 'Зарплата від, грн' })

    await user.type(salary, 'багато')
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(await screen.findByText('Вкажіть суму цифрами')).toBeInTheDocument()
    expect(salary).toHaveAccessibleDescription('Вкажіть суму цифрами')
    expect(salary).toHaveFocus()
    expect(router.state.location.search).toBe('')

    await user.clear(salary)
    await user.type(salary, '18 000')
    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(await findHeading('Знайдено 4 вакансії')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?salaryFrom=18000')
    expect(screen.queryByText('Вкажіть суму цифрами')).not.toBeInTheDocument()
  })

  it('restores the form after going back', async () => {
    const { user, router } = renderApp('/')
    await findHeading('Знайдено 5 вакансій')
    const query = screen.getByRole('searchbox', { name: 'Посада або компанія' })

    await user.type(query, 'Бухгалтер')
    await user.click(screen.getByRole('button', { name: 'Знайти' }))
    await findHeading('Знайдено 1 вакансію')

    await act(() => router.navigate(-1))

    expect(await findHeading('Знайдено 5 вакансій')).toBeInTheDocument()
    expect(query).toHaveValue('')
  })

  it('shows the reset button only when filters are applied', async () => {
    db.vacancies = createNumberedVacancies(25)
    renderApp('/?page=2')
    await findHeading('Знайдено 25 вакансій')

    expect(screen.queryByRole('button', { name: 'Скинути фільтри' })).not.toBeInTheDocument()
  })

  it('resets all filters and moves focus to the heading', async () => {
    const { user, router } = renderApp(`/${search({ q: 'піксель', remote: '1' })}`)
    await findHeading('Знайдено 2 вакансії')

    await user.click(screen.getByRole('button', { name: 'Скинути фільтри' }))

    expect(await findHeading('Знайдено 5 вакансій')).toHaveFocus()
    expect(router.state.location.search).toBe('')
    expect(screen.getByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue('')
    expect(screen.getByRole('checkbox', { name: 'Віддалено' })).not.toBeChecked()
    expect(screen.queryByRole('button', { name: 'Скинути фільтри' })).not.toBeInTheDocument()

    await act(() => router.navigate(-1))

    expect(await findHeading('Знайдено 2 вакансії')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue('піксель')
  })

  it('offers to reset filters when nothing is found', async () => {
    const { user } = renderApp(`/${search({ q: 'астронавт' })}`)

    expect(await screen.findByText('Вакансій не знайдено')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Скинути фільтри' }))

    expect(await findHeading('Знайдено 5 вакансій')).toHaveFocus()
  })

  it('does not add a history entry when the same search is submitted again', async () => {
    const { user, router } = renderApp(`/${search({ q: 'піксель', utm_source: 'mail' })}`)
    await findHeading('Знайдено 2 вакансії')

    await user.click(screen.getByRole('button', { name: 'Знайти' }))

    expect(router.state.historyAction).toBe('REPLACE')
    expect(router.state.location.search).toBe(search({ q: 'піксель' }))
  })

  it('names the selected city when the cities failed to load', async () => {
    server.use(
      http.get(api('/cities'), () => HttpResponse.json({ message: 'Error' }, { status: 500 })),
    )
    renderApp('/?city=2')

    expect(await screen.findByDisplayValue('Міста не завантажились')).toBeInTheDocument()
  })

  it('offers to reset filters when the API does not know the city', async () => {
    const { user, router } = renderApp('/?city=999')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося застосувати фільтри')
    expect(await screen.findByDisplayValue('Невідоме місто')).toBeInTheDocument()
    await user.click(within(alert).getByRole('link', { name: 'Скинути фільтри' }))

    expect(await findHeading('Знайдено 5 вакансій')).toHaveFocus()
    expect(router.state.location.search).toBe('')
  })
})

describe('VacanciesPage: pagination', () => {
  it('hides the pagination when everything fits on one page', async () => {
    renderApp('/')
    await findHeading('Знайдено 5 вакансій')

    expect(
      screen.queryByRole('navigation', { name: 'Сторінки результатів' }),
    ).not.toBeInTheDocument()
  })

  it('switches pages and moves focus to the top of the list', async () => {
    db.vacancies = createNumberedVacancies(25)
    const { user, router } = renderApp('/')
    const pagination = await screen.findByRole('navigation', { name: 'Сторінки результатів' })

    expect(within(pagination).getByRole('link', { name: 'Сторінка 1' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(pagination).queryByRole('link', { name: 'Попередня сторінка' })).toBeNull()

    await user.click(within(pagination).getByRole('link', { name: 'Наступна сторінка' }))

    expect(await screen.findByRole('link', { name: 'Вакансія 11' })).toBeInTheDocument()
    expect(router.state.location.search).toBe('?page=2')
    expect(screen.getByRole('link', { name: 'Сторінка 2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(screen.getByRole('status')).toHaveTextContent('Знайдено 25 вакансій, сторінка 2 з 3')
  })

  it('keeps the filters in page links', async () => {
    db.vacancies = createNumberedVacancies(25)
    renderApp(`/${search({ q: 'Вакансія' })}`)
    const pagination = await screen.findByRole('navigation', { name: 'Сторінки результатів' })

    expect(within(pagination).getByRole('link', { name: 'Сторінка 2' })).toHaveAttribute(
      'href',
      `/${search({ q: 'Вакансія', page: '2' })}`,
    )
  })

  it('keeps unsubmitted input when the page changes', async () => {
    db.vacancies = createNumberedVacancies(25)
    const { user } = renderApp('/')
    const pagination = await screen.findByRole('navigation', { name: 'Сторінки результатів' })

    await user.type(screen.getByRole('searchbox', { name: 'Посада або компанія' }), 'дизайнер')
    await user.click(within(pagination).getByRole('link', { name: 'Сторінка 3' }))
    await screen.findByRole('link', { name: 'Вакансія 21' })

    // Поле шукаємо заново: якби форма перемонтувалась, старий елемент зберіг би текст
    expect(screen.getByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue('дизайнер')
  })

  it('keeps focus on the link when a page is opened in a new tab', async () => {
    db.vacancies = createNumberedVacancies(25)
    const { user, router } = renderApp('/')
    const pagination = await screen.findByRole('navigation', { name: 'Сторінки результатів' })
    const link = within(pagination).getByRole('link', { name: 'Сторінка 2' })

    await user.keyboard('{Meta>}')
    await user.click(link)
    await user.keyboard('{/Meta}')

    expect(link).toHaveFocus()
    expect(router.state.location.search).toBe('')
  })

  it('offers the first page when the page number is too big', async () => {
    const { user } = renderApp('/?page=9')

    expect(await screen.findByText('Такої сторінки немає')).toBeInTheDocument()
    expect(screen.getByText('Результати закінчуються на сторінці 1.')).toBeInTheDocument()
    expect(screen.getByText('Знайдено 5 вакансій, сторінки 9 немає')).toHaveAttribute(
      'role',
      'status',
    )
    await user.click(screen.getByRole('link', { name: 'До першої сторінки' }))

    expect(await screen.findAllByRole('article')).toHaveLength(5)
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })
})
