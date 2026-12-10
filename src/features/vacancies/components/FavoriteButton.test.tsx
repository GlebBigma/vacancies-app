import { screen, waitFor } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { deferred } from '@/test/deferred'
import { api, db } from '@/test/handlers'
import { renderApp } from '@/test/render'
import { server } from '@/test/server'

function findHeart(title: string) {
  return screen.findByRole('button', { name: `Зберегти: ${title}` })
}

function findInDb(id: number | string | readonly string[] | undefined) {
  return db.vacancies.find((vacancy) => String(vacancy.id) === String(id))
}

function isSavedOnServer(id: number) {
  return findInDb(id)?.isFavorite
}

describe('Saving a vacancy', () => {
  it('shows vacancies saved earlier', async () => {
    const saved = findInDb(1002)
    if (saved) saved.isFavorite = true
    renderApp('/')

    expect(await findHeart('Продавець-консультант')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Зберегти: Бухгалтер' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('fills the heart before the server responds', async () => {
    server.use(
      http.post(api('/favorites/:id'), async () => {
        await delay('infinite')
      }),
    )
    const { user } = renderApp('/')

    const heart = await findHeart('Бухгалтер')
    await user.click(heart)

    await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'true'))
  })

  it('keeps the list and the details page in sync', async () => {
    const { user } = renderApp('/')

    await user.click(await findHeart('Бухгалтер'))
    await waitFor(() => expect(isSavedOnServer(1003)).toBe(true))

    await user.click(screen.getByRole('link', { name: 'Бухгалтер' }))
    const toggle = await screen.findByRole('button', { name: 'Збережено' })

    await user.click(toggle)
    expect(await screen.findByRole('button', { name: 'Зберегти' })).toBeVisible()
    await waitFor(() => expect(isSavedOnServer(1003)).toBe(false))

    await user.click(screen.getByRole('link', { name: 'До списку вакансій' }))
    expect(await findHeart('Бухгалтер')).toHaveAttribute('aria-pressed', 'false')
  })

  it('saves on the details page while it still shows the copy from the list', async () => {
    server.use(
      http.get(api('/vacancies/:id'), async () => {
        await delay('infinite')
      }),
    )
    const { user } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))
    await user.click(await screen.findByRole('button', { name: 'Зберегти' }))

    expect(await screen.findByRole('button', { name: 'Збережено' })).toBeVisible()
  })

  it('rolls back and explains when saving fails', async () => {
    const { user } = renderApp('/')
    const heart = await findHeart('Бухгалтер')
    // Оновлення списку після помилки не завершиться, тож правильний стан може дати лише відкат
    server.use(
      http.post(api('/favorites/:id'), () =>
        HttpResponse.json({ message: 'Error' }, { status: 500 }),
      ),
      http.get(api('/vacancies'), async () => {
        await delay('infinite')
      }),
    )

    await user.click(heart)

    const text = 'Не вдалося зберегти «Бухгалтер». Спробуйте ще раз.'
    expect(await screen.findByText(text)).toBeInTheDocument()
    expect(heart).toHaveAttribute('aria-pressed', 'false')
    expect(isSavedOnServer(1003)).toBe(false)

    await user.click(screen.getByRole('button', { name: 'Закрити повідомлення' }))
    expect(screen.queryByText(text)).not.toBeInTheDocument()
  })

  it('sends rapid clicks to the server one at a time and in order', async () => {
    const requests: string[] = []
    let inFlight = 0
    let maxInFlight = 0
    // Перший запит чекає, поки людина клікне тричі: без черги всі три полетіли б одночасно
    const firstRequest = deferred()
    const handle = async (method: string, id: string | readonly string[] | undefined) => {
      requests.push(method)
      inFlight += 1
      maxInFlight = Math.max(maxInFlight, inFlight)
      if (requests.length === 1) await firstRequest.promise
      const vacancy = findInDb(id)
      if (vacancy) vacancy.isFavorite = method === 'POST'
      inFlight -= 1
      return new HttpResponse(null, { status: 204 })
    }
    server.use(
      http.post(api('/favorites/:id'), ({ params }) => handle('POST', params.id)),
      http.delete(api('/favorites/:id'), ({ params }) => handle('DELETE', params.id)),
    )
    const { user } = renderApp('/')

    const heart = await findHeart('Бухгалтер')
    await user.click(heart)
    await user.click(heart)
    await user.click(heart)
    await waitFor(() => expect(requests).toEqual(['POST']))
    firstRequest.resolve()

    await waitFor(() => expect(requests).toEqual(['POST', 'DELETE', 'POST']))
    await waitFor(() => expect(isSavedOnServer(1003)).toBe(true))
    expect(maxInFlight).toBe(1)
    expect(heart).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps the last click when an earlier one in the queue fails', async () => {
    const firstPost = deferred()
    let posts = 0
    let deleteStarted = false
    server.use(
      http.post(api('/favorites/:id'), async () => {
        posts += 1
        if (posts > 1) return new HttpResponse(null, { status: 204 })
        await firstPost.promise
        return HttpResponse.json({ message: 'Error' }, { status: 500 })
      }),
      http.delete(api('/favorites/:id'), async () => {
        deleteStarted = true
        await delay('infinite')
      }),
    )
    const { user } = renderApp('/')
    const heart = await findHeart('Бухгалтер')

    await user.click(heart)
    await user.click(heart)
    await user.click(heart)
    firstPost.resolve()

    // DELETE стартує лише після onError і onSettled першого кліку
    await waitFor(() => expect(deleteStarted).toBe(true))
    expect(heart).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText(/Не вдалося/)).not.toBeInTheDocument()
  })

  it('does not let the refetch after the first click undo the second one', async () => {
    const post = deferred()
    let deleteStarted = false
    server.use(
      http.post(api('/favorites/:id'), async ({ params }) => {
        await post.promise
        const vacancy = findInDb(params.id)
        if (vacancy) vacancy.isFavorite = true
        return new HttpResponse(null, { status: 204 })
      }),
      http.delete(api('/favorites/:id'), async () => {
        deleteStarted = true
        await delay('infinite')
      }),
    )
    const { user } = renderApp('/')
    const heart = await findHeart('Бухгалтер')

    await user.click(heart)
    await user.click(heart)
    post.resolve()

    // DELETE стартує лише після onSettled першого кліку, тобто після можливого оновлення списку
    await waitFor(() => expect(deleteStarted).toBe(true))
    expect(heart).toHaveAttribute('aria-pressed', 'false')
  })

  it('ignores a list response that was already in flight before the click', async () => {
    const { user, queryClient } = renderApp('/')
    const heart = await findHeart('Бухгалтер')

    // Знімок до кліку: тут isFavorite ще false
    const staleItems = structuredClone(db.vacancies)
    const list = deferred()
    let listRequested = false
    server.use(
      http.get(api('/vacancies'), async () => {
        listRequested = true
        await list.promise
        return HttpResponse.json({ items: staleItems, total: staleItems.length, page: 1, pages: 1 })
      }),
      http.post(api('/favorites/:id'), async () => {
        await delay('infinite')
      }),
    )
    void queryClient.refetchQueries({ queryKey: ['vacancies', 'list'] })
    await waitFor(() => expect(listRequested).toBe(true))

    await user.click(heart)
    await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'true'))
    list.resolve()

    // Без cancelQueries запит дочекався б відповіді, записав старе isFavorite і лише тоді став idle
    await waitFor(() =>
      expect(queryClient.getQueryState(['vacancies', 'list', {}])?.fetchStatus).toBe('idle'),
    )
    expect(heart).toHaveAttribute('aria-pressed', 'true')
  })

  it('explains when removing from saved fails', async () => {
    const saved = findInDb(1003)
    if (saved) saved.isFavorite = true
    server.use(
      http.delete(api('/favorites/:id'), () =>
        HttpResponse.json({ message: 'Error' }, { status: 500 }),
      ),
    )
    const { user } = renderApp('/')

    const heart = await findHeart('Бухгалтер')
    await user.click(heart)

    expect(
      await screen.findByText('Не вдалося прибрати «Бухгалтер» зі збережених. Спробуйте ще раз.'),
    ).toBeInTheDocument()
    expect(heart).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows "not found" when a vacancy saved from the list copy was deleted', async () => {
    let detailRequests = 0
    server.use(
      http.get(api('/vacancies/:id'), async () => {
        detailRequests += 1
        // Перший запит деталей висить, тож сторінка показує копію зі списку. Після збереження
        // onSettled запитує деталі знову, і API відповідає, що вакансії вже немає
        if (detailRequests === 1) await delay('infinite')
        return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
      }),
    )
    const { user } = renderApp('/')

    await user.click(await screen.findByRole('link', { name: 'Бухгалтер' }))
    await user.click(await screen.findByRole('button', { name: 'Зберегти' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Вакансію не знайдено' }),
    ).toBeInTheDocument()
  })
})
