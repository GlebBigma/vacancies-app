import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '@/test/render'

describe('SiteHeader', () => {
  it('links the logo to the list and reads it with a space before Light', async () => {
    renderApp('/vacancies/1001')

    const banner = await screen.findByRole('banner')
    expect(banner).toContainElement(screen.getByRole('link', { name: 'WORK.ua Light' }))
    expect(screen.getByRole('link', { name: 'WORK.ua Light' })).toHaveAttribute('href', '/')
  })
})
