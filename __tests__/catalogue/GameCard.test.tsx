// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import { GameCard } from '@/app/catalogue/components/GameCard'

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

vi.mock('next/link', () => ({
  default: ({ href, children, className, ...props }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className} {...props}>
      {children}
    </a>
  ),
}))

const baseGame = {
  id: 11,
  appId: 1011,
  name: 'Sky Trails',
  website: null,
  releaseDate: null,
  price: 19.99,
  discount: 10,
  developers: 'Pulse Studio',
  publishers: null,
  windows: true,
  mac: false,
  linux: false,
  userScore: 85,
  positive: 1000,
  negative: 120,
  aboutTheGame: 'Explore the skies.',
}

describe('GameCard', () => {
  it('shows Free when game price is zero', () => {
    render(
      <GameCard
        game={{
          ...baseGame,
          price: 0,
          discount: 0,
        }}
      />
    )

    expect(screen.getByText('Free')).toBeTruthy()
    expect(screen.queryByText('$0.00')).toBeNull()
  })

  it('shows formatted price and discount for paid games', () => {
    render(<GameCard game={baseGame} />)

    expect(screen.getByText('$19.99')).toBeTruthy()
    expect(screen.getByText('-10%')).toBeTruthy()
  })
})
