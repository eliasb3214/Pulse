import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/games/route'
import prisma from '@/lib/prisma'

/**
 * Mock the Prisma client to avoid database dependencies during testing.
 * The mock provides a $queryRaw method that simulates raw SQL query results.
 */
vi.mock('@/lib/prisma', () => {
  return {
    default: {
      game: {
        count: vi.fn(),
        findMany: vi.fn(),
      },
    },
  }
})

/**
 * Typed reference to the mocked Prisma instance.
 */
const mockedPrisma = prisma as unknown as {
  game: {
    count: ReturnType<typeof vi.fn>
    findMany: ReturnType<typeof vi.fn>
  }
}

/**
 * Sample game object matching the expected API response shape for testing.
 */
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
    mockedPrisma.game.count.mockResolvedValueOnce(1)
    mockedPrisma.game.findMany.mockResolvedValueOnce([sampleGame])

    const response = await GET(new Request('http://localhost:3000/api/games'))
    const body = await response.json()

    expect(response.status).toBe(200)
  /**
   * Validates that the API correctly parses numeric query parameters and
   * clamps them within valid ranges (limit max 60).
   * Expects: page=3, limit clamped from 999 to 60, totalPages calculated as 2.
   */
    expect(mockedPrisma.game.count).toHaveBeenCalledTimes(1)
    expect(mockedPrisma.game.findMany).toHaveBeenCalledTimes(1)
    expect(body).toEqual({
      page: 1,
      limit: 24,
      totalCount: 1,
      totalPages: 1,
      games: [sampleGame],
      total: 1,
    })
  })

  it('parses and clamps page and limit query params', async () => {
    mockedPrisma.game.count.mockResolvedValueOnce(120)
    mockedPrisma.game.findMany.mockResolvedValueOnce([sampleGame])

    const response = await GET(new Request('http://localhost:3000/api/games?page=3&limit=999'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.page).toBe(3)
  /**
   * Validates that the API gracefully handles invalid query parameter values
   * (non-numeric, negative) by falling back to default values.
   * Expects: page=1 (default), limit=24 (default), empty games array.
   */
    expect(body.limit).toBe(60)
    expect(body.totalCount).toBe(120)
    expect(body.totalPages).toBe(2)
  })

  it('falls back to defaults for invalid numeric params', async () => {
    mockedPrisma.game.count.mockResolvedValueOnce(0)
    mockedPrisma.game.findMany.mockResolvedValueOnce([])

    const response = await GET(new Request('http://localhost:3000/api/games?page=abc&limit=-1'))
  /**
   * Validates that totalPages is always at least 1, even when no games exist.
   * This prevents division-by-zero and ensures pagination controls remain valid.
   * Expects: totalCount=0, totalPages=1, empty games array, status 200.
   */
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.page).toBe(1)
    expect(body.limit).toBe(24)
    expect(body.totalCount).toBe(0)
    expect(body.totalPages).toBe(1)
    expect(body.games).toEqual([])
  })

  it('keeps totalPages at minimum 1 when count is empty', async () => {
    mockedPrisma.game.count.mockResolvedValueOnce(0)
    mockedPrisma.game.findMany.mockResolvedValueOnce([])
/**
   * Validates that the API returns a 500 error when the database query fails.
   * Ensures proper error handling and meaningful responses on database errors.
   * Expects: status 500, error message "Failed to load games."
   */
  
    const response = await GET(new Request('http://localhost:3000/api/games'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.totalCount).toBe(0)
    expect(body.totalPages).toBe(1)
    expect(body.games).toEqual([])
  })

  it('returns 500 when a database query fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mockedPrisma.game.count.mockRejectedValueOnce(new Error('database unavailable'))

    const response = await GET(new Request('http://localhost:3000/api/games'))
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body).toEqual({ error: 'Failed to load games.' })

    consoleErrorSpy.mockRestore()
  })

  it('supports metadata-only mode without running pagination queries', async () => {
    mockedPrisma.game.findMany.mockResolvedValueOnce([
      {
        genres: 'Action, Indie',
        tags: 'RPG',
      },
    ])

    const response = await GET(new Request('http://localhost:3000/api/games?filterMeta=true&metaOnly=true'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(mockedPrisma.game.count).not.toHaveBeenCalled()
    expect(mockedPrisma.game.findMany).toHaveBeenCalledTimes(1)
    expect(body).toEqual({
      filterMeta: {
        genres: {
          Action: 1,
          Indie: 1,
        },
        tags: {
          RPG: 1,
        },
      },
    })
  })
})
