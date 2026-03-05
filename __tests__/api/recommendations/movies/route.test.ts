/**
 * Tests for POST /api/recommendations/movies.
 * Mocks Prisma and @google/genai. Follows catalogue (games) test style.
 * Covers: invalid body, gameId validation, game not found, empty catalog,
 * missing GEMINI_API_KEY, invalid Gemini JSON, success.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/api/recommendations/movies/route'
import prisma from '@/lib/prisma'

const mockGenerateContent = vi.fn()
vi.mock('@google/genai', () => ({
  GoogleGenAI: function GoogleGenAI() {
    return {
      models: {
        generateContent: (...args: unknown[]) => mockGenerateContent(...args),
      },
    }
  },
}))

vi.mock('@/lib/prisma', () => ({
  default: {
    game: { findUnique: vi.fn() },
    genre: { findMany: vi.fn() },
    movieGenre: { findMany: vi.fn() },
    movie: { findMany: vi.fn() },
  },
}))

const mockedPrisma = prisma as unknown as {
  game: { findUnique: ReturnType<typeof vi.fn> }
  genre: { findMany: ReturnType<typeof vi.fn> }
  movieGenre: { findMany: ReturnType<typeof vi.fn> }
  movie: { findMany: ReturnType<typeof vi.fn> }
}

const sampleGame = {
  name: 'Test Game',
  developers: 'Test Dev',
  aboutTheGame: 'A great game.',
  genres: 'Action',
  tags: 'indie, singleplayer',
}

const sampleCatalogMovie = {
  id: 10,
  title: 'Sample Movie',
  overview: 'A great film.',
  movieGenres: [{ genre: { name: 'Action' } }],
}

const sampleMovieDetails = {
  id: 10,
  title: 'Sample Movie',
  overview: 'A great film.',
  relDate: '2024-01-01',
}

const sampleGeminiResponse = {
  text: JSON.stringify({
    recommendations: [
      { movieId: 10, reason: 'Matches the game theme.' },
    ],
  }),
}

function postRequest(body: unknown) {
  return new Request('http://localhost:3000/api/recommendations/movies', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('POST /api/recommendations/movies', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.GEMINI_API_KEY = 'test-key'
  })

  it('returns 400 when body is missing gameId', async () => {
    const response = await POST(postRequest({}))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('gameId is required and must be a positive number')
    expect(mockedPrisma.game.findUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is not a number', async () => {
    const response = await POST(postRequest({ gameId: '42' }))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('gameId is required and must be a positive number')
    expect(mockedPrisma.game.findUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is 0', async () => {
    const response = await POST(postRequest({ gameId: 0 }))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('gameId is required and must be a positive number')
    expect(mockedPrisma.game.findUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is negative', async () => {
    const response = await POST(postRequest({ gameId: -1 }))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('gameId is required and must be a positive number')
    expect(mockedPrisma.game.findUnique).not.toHaveBeenCalled()
  })

  it('returns 400 for invalid JSON body', async () => {
    const response = await POST(
      new Request('http://localhost:3000/api/recommendations/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'not json',
      })
    )
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe('Invalid JSON body')
    expect(mockedPrisma.game.findUnique).not.toHaveBeenCalled()
  })

  it('returns 404 when game is not found', async () => {
    mockedPrisma.game.findUnique.mockResolvedValueOnce(null)

    const response = await POST(postRequest({ gameId: 999 }))
    const body = await response.json()

    expect(response.status).toBe(404)
    expect(body.error).toBe('Game not found')
    expect(mockedPrisma.game.findUnique).toHaveBeenCalledTimes(1)
    expect(mockGenerateContent).not.toHaveBeenCalled()
  })

  it('returns 503 when catalog is empty', async () => {
    mockedPrisma.game.findUnique.mockResolvedValueOnce(sampleGame)
    mockedPrisma.genre.findMany.mockResolvedValueOnce([])
    mockedPrisma.movie.findMany.mockResolvedValueOnce([])

    const response = await POST(postRequest({ gameId: 1 }))
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body.error).toBe('No movies in catalog. Seed movies first.')
    expect(mockGenerateContent).not.toHaveBeenCalled()
  })

  it('returns 500 when GEMINI_API_KEY is not set', async () => {
    const orig = process.env.GEMINI_API_KEY
    delete process.env.GEMINI_API_KEY
    mockedPrisma.game.findUnique.mockResolvedValueOnce(sampleGame)
    mockedPrisma.movie.findMany.mockResolvedValueOnce([sampleCatalogMovie])

    const response = await POST(postRequest({ gameId: 1 }))
    const body = await response.json()

    process.env.GEMINI_API_KEY = orig
    expect(response.status).toBe(500)
    expect(body.error).toBe('GEMINI_API_KEY is not configured')
  })

  it('returns 500 when Gemini response is not valid JSON', async () => {
    mockedPrisma.game.findUnique.mockResolvedValueOnce(sampleGame)
    mockedPrisma.genre.findMany.mockResolvedValueOnce([{ id: 1, name: 'Action' }])
    mockedPrisma.movieGenre.findMany.mockResolvedValueOnce([{ movieId: 10 }])
    mockedPrisma.movie.findMany.mockResolvedValueOnce([sampleCatalogMovie])
    mockGenerateContent.mockResolvedValueOnce({ text: 'not json' })

    const response = await POST(postRequest({ gameId: 1 }))
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body.error).toBe('Recommendations response was not valid JSON. Try again.')
  })

  it('returns 200 with gameName, strategy, catalogSize and recommendations on success', async () => {
    mockedPrisma.game.findUnique.mockResolvedValueOnce(sampleGame)
    mockedPrisma.genre.findMany.mockResolvedValueOnce([{ id: 1, name: 'Action' }])
    mockedPrisma.movieGenre.findMany.mockResolvedValueOnce([{ movieId: 10 }])
    mockedPrisma.movie.findMany
      .mockResolvedValueOnce([sampleCatalogMovie])
      .mockResolvedValueOnce([sampleMovieDetails])
      .mockResolvedValueOnce([sampleMovieDetails])
    mockGenerateContent.mockResolvedValueOnce(sampleGeminiResponse)

    const response = await POST(postRequest({ gameId: 1 }))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.gameName).toBe('Test Game')
    expect(body.strategy).toBe('subset')
    expect(body.catalogSize).toBe(1)
    expect(Array.isArray(body.recommendations)).toBe(true)
    expect(body.recommendations).toHaveLength(1)
    expect(body.recommendations[0]).toMatchObject({
      movieId: 10,
      title: 'Sample Movie',
      overview: 'A great film.',
      reason: 'Matches the game theme.',
    })
    expect(mockedPrisma.game.findUnique).toHaveBeenCalledTimes(1)
    expect(mockGenerateContent).toHaveBeenCalledTimes(1)
  })

  it('returns 500 when an error is thrown during processing', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mockedPrisma.game.findUnique.mockResolvedValueOnce(sampleGame)
    mockedPrisma.genre.findMany.mockResolvedValueOnce([{ id: 1, name: 'Action' }])
    mockedPrisma.movieGenre.findMany.mockResolvedValueOnce([{ movieId: 10 }])
    mockedPrisma.movie.findMany.mockResolvedValueOnce([sampleCatalogMovie])
    mockGenerateContent.mockRejectedValueOnce(new Error('Gemini API error'))

    const response = await POST(postRequest({ gameId: 1 }))
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body).toHaveProperty('error')
    expect(typeof body.error).toBe('string')
    expect(body.error.length).toBeGreaterThan(0)

    consoleErrorSpy.mockRestore()
  })
})
