// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import GameDetails from '@/app/catalogue/[id]/page'

const mockGetServerSession = vi.fn()

vi.mock('next-auth', () => ({
  getServerSession: (...args: unknown[]) => mockGetServerSession(...args),
}))

vi.mock('@/lib/auth', () => ({
  authConfig: {},
}))

const mockNotFound = vi.fn(() => {
  throw new Error('NEXT_NOT_FOUND')
})

vi.mock('next/navigation', () => ({
  notFound: () => mockNotFound(),
}))

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}))

const mockFindUnique = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    game: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}))

const baseGame = {
  id: 7,
  appId: 1007,
  name: 'Star Voyage',
  website: 'https://cdn.example.com/game.jpg',
  releaseDate: '2026-01-10',
  estimatedOwners: '100000-200000',
  price: 19.99,
  discount: 25,
  supportedLanguages: 'A co-op space adventure.',
  aboutTheGame: 'Legacy description should not be displayed when supportedLanguages exists.',
  windows: true,
  mac: false,
  linux: true,
  publishers: 'Pulse Studio',
  tags: 'Co-op, Space',
}

describe('Catalogue game detail page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetServerSession.mockResolvedValue(null)
  })

  it('renders game details for a valid id', async () => {
    mockFindUnique.mockResolvedValue(baseGame)

    const ui = await GameDetails({ params: { id: '7' } })
    render(ui)

    expect(screen.getByText('Star Voyage')).toBeTruthy()
    expect(screen.getByText('A co-op space adventure.')).toBeTruthy()
    expect(
      screen.queryByText('Legacy description should not be displayed when supportedLanguages exists.')
    ).toBeNull()
    expect(screen.getByText('2026-01-10')).toBeTruthy()
    expect(screen.getByText('$19.99 (-25%)')).toBeTruthy()
    expect(screen.getByText('Windows, Linux')).toBeTruthy()
    expect(screen.getByText('Pulse Studio')).toBeTruthy()
    expect(screen.getByText('Co-op, Space')).toBeTruthy()
    expect(screen.getByRole('img', { name: 'Star Voyage' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '← Back to catalogue' })).toBeTruthy()

    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: 7 } })
    expect(mockGetServerSession).toHaveBeenCalledTimes(1)
  })

  it('calls notFound for non-numeric ids', async () => {
    await expect(GameDetails({ params: { id: 'abc' } })).rejects.toThrow('NEXT_NOT_FOUND')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('calls notFound when game does not exist', async () => {
    mockFindUnique.mockResolvedValue(null)

    await expect(GameDetails({ params: { id: '404' } })).rejects.toThrow('NEXT_NOT_FOUND')
    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: 404 } })
  })

  it('hides numeric-only descriptions', async () => {
    mockFindUnique.mockResolvedValue({
      ...baseGame,
      supportedLanguages: '12345',
      aboutTheGame: 'Fallback description',
    })

    const ui = await GameDetails({ params: { id: '7' } })
    render(ui)

    expect(screen.queryByText('12345')).toBeNull()
    expect(screen.queryByText('Fallback description')).toBeNull()
  })

  it('shows Free when game price is zero', async () => {
    mockFindUnique.mockResolvedValue({
      ...baseGame,
      price: 0,
      discount: 0,
    })

    const ui = await GameDetails({ params: { id: '7' } })
    render(ui)

    expect(screen.getByText('Free')).toBeTruthy()
    expect(screen.queryByText('$0.00')).toBeNull()
  })
})
