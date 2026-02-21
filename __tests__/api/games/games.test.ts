import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/games/route'
import prisma from '@/lib/prisma'

vi.mock('@/lib/prisma', () => {
  return {
    default: {
      $queryRaw: vi.fn(),
    },
  }
})

type QueryRawMock = ReturnType<typeof vi.fn>

const mockedPrisma = prisma as unknown as {
  $queryRaw: QueryRawMock
}

const sampleGame = {
  id: 1,
  appId: 10,
  name: 'Sample Game',
  website: 'https://example.com/image.jpg',
  releaseDate: '2026-01-01',
  price: 19.99,
  discount: 10,
  developers: 'Studio',
  publishers: 'Publisher',
  windows: true,
  mac: false,
  linux: false,
}

describe('GET /api/games', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns paginated games with default parameters', async () => {
    mockedPrisma.$queryRaw.mockResolvedValueOnce([{ total_count: 1 }]).mockResolvedValueOnce([sampleGame])

    const response = await GET(new Request('http://localhost:3000/api/games'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(mockedPrisma.$queryRaw).toHaveBeenCalledTimes(2)
    expect(body).toEqual({
      page: 1,
      limit: 24,
      totalCount: 1,
      totalPages: 1,
      games: [sampleGame],
    })
  })

  it('parses and clamps page and limit query params', async () => {
    mockedPrisma.$queryRaw.mockResolvedValueOnce([{ total_count: 120 }]).mockResolvedValueOnce([sampleGame])

    const response = await GET(new Request('http://localhost:3000/api/games?page=3&limit=999'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.page).toBe(3)
    expect(body.limit).toBe(60)
    expect(body.totalCount).toBe(120)
    expect(body.totalPages).toBe(2)
  })

  it('falls back to defaults for invalid numeric params', async () => {
    mockedPrisma.$queryRaw.mockResolvedValueOnce([{ total_count: 0 }]).mockResolvedValueOnce([])

    const response = await GET(new Request('http://localhost:3000/api/games?page=abc&limit=-1'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.page).toBe(1)
    expect(body.limit).toBe(24)
    expect(body.totalCount).toBe(0)
    expect(body.totalPages).toBe(1)
    expect(body.games).toEqual([])
  })

  it('keeps totalPages at minimum 1 when count is empty', async () => {
    mockedPrisma.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([])

    const response = await GET(new Request('http://localhost:3000/api/games'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.totalCount).toBe(0)
    expect(body.totalPages).toBe(1)
    expect(body.games).toEqual([])
  })

  it('returns 500 when a database query fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mockedPrisma.$queryRaw.mockRejectedValueOnce(new Error('database unavailable'))

    const response = await GET(new Request('http://localhost:3000/api/games'))
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body).toEqual({ error: 'Failed to load games.' })

    consoleErrorSpy.mockRestore()
  })
})