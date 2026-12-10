import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CompanyLogo } from './CompanyLogo'

const name = 'Студія Піксель'

function getImage(container: HTMLElement) {
  return container.querySelector('img')
}

describe('CompanyLogo', () => {
  it('shows the logo image when there is a URL', () => {
    const { container } = render(
      <CompanyLogo name={name} logo="https://api.test/a.svg" size="card" />,
    )

    expect(getImage(container)).toHaveAttribute('src', 'https://api.test/a.svg')
    expect(screen.queryByText('С')).not.toBeInTheDocument()
  })

  it('shows the first letter when there is no logo', () => {
    const { container } = render(<CompanyLogo name={name} logo={null} size="card" />)

    expect(getImage(container)).toBeNull()
    expect(screen.getByText('С')).toBeInTheDocument()
  })

  it('falls back to the letter when the image fails to load', () => {
    const { container } = render(
      <CompanyLogo name={name} logo="https://api.test/broken.svg" size="card" />,
    )

    const image = getImage(container)
    expect(image).not.toBeNull()
    if (image) fireEvent.error(image)

    expect(getImage(container)).toBeNull()
    expect(screen.getByText('С')).toBeInTheDocument()
  })

  it('tries a new URL after the previous one failed', () => {
    const { container, rerender } = render(
      <CompanyLogo name={name} logo="https://api.test/broken.svg" size="card" />,
    )
    const image = getImage(container)
    if (image) fireEvent.error(image)

    rerender(<CompanyLogo name={name} logo="https://api.test/new.svg" size="card" />)

    expect(getImage(container)).toHaveAttribute('src', 'https://api.test/new.svg')
  })
})
