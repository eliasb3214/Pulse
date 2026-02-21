/**
 * Tests for POST /api/quiz/generate
 * Mocks Prisma (game.findUnique) and @google/genai.
 * Covers: invalid body, game not found, missing GEMINI_API_KEY, success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/quiz/generate/route'

const mockFindUnique = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    game: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}))

const { mockGenerateContent } = vi.hoisted(() => ({
  mockGenerateContent: vi.fn(),
}))
vi.mock('@google/genai', () => ({
  GoogleGenAI: function GoogleGenAI() {
    return {
      models: {
        generateContent: (...args: unknown[]) => mockGenerateContent(...args),
      },
    }
  },
}))

describe('POST /api/quiz/generate', () => {
  const validGeminiResponse = {
    text: JSON.stringify({
      questions: [
        {
          question: 'What year was this game released?',
          options: ['2020', '2021', '2022', '2023'],
          correctIndex: 1,
        },
        {
          question: 'Who is the main character?',
          options: ['Alice', 'Bob', 'Carol', 'Dave'],
          correctIndex: 0,
        },
      ],
    }),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.GEMINI_API_KEY = 'test-key'
  })

  it('returns 400 when body is missing gameId', async () => {
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId is required and must be a positive number')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is not a number', async () => {
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: '42' }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId is required and must be a positive number')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is 0', async () => {
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 0 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId is required and must be a positive number')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is negative', async () => {
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: -1 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId is required and must be a positive number')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 for invalid JSON body', async () => {
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Invalid JSON body')
    expect(mockFindUnique).not.toHaveBeenCalled()
  })

  it('returns 404 when game is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 999 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Game not found')
    expect(mockFindUnique).toHaveBeenCalledWith({
      where: { id: 999 },
      select: {
        name: true,
        developers: true,
        aboutTheGame: true,
        genres: true,
        tags: true,
      },
    })
    expect(mockGenerateContent).not.toHaveBeenCalled()
  })

  it('returns 500 when GEMINI_API_KEY is not set', async () => {
    const orig = process.env.GEMINI_API_KEY
    delete process.env.GEMINI_API_KEY
    mockFindUnique.mockResolvedValue({
      name: 'Test Game',
      developers: 'Dev',
      aboutTheGame: 'About',
      genres: 'Action',
      tags: 'indie',
    })
    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 1 }),
    })
    const res = await POST(req)
    process.env.GEMINI_API_KEY = orig
    expect(res.status).toBe(500)
    const data = await res.json()
    expect(data.error).toBe('GEMINI_API_KEY is not configured')
  })

  it('returns 200 with gameName and questions on success', async () => {
    mockFindUnique.mockResolvedValue({
      name: 'Test Game',
      developers: 'Test Dev',
      aboutTheGame: 'A great game.',
      genres: 'Action, Adventure',
      tags: 'indie, singleplayer',
    })
    mockGenerateContent.mockResolvedValue(validGeminiResponse)

    const req = new Request('http://localhost/api/quiz/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 1 }),
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.gameName).toBe('Test Game')
    expect(Array.isArray(data.questions)).toBe(true)
    expect(data.questions).toHaveLength(2)
    expect(data.questions[0]).toEqual({
      question: 'What year was this game released?',
      options: ['2020', '2021', '2022', '2023'],
      correctIndex: 1,
    })
    expect(data.questions[1]).toEqual({
      question: 'Who is the main character?',
      options: ['Alice', 'Bob', 'Carol', 'Dave'],
      correctIndex: 0,
    })
    expect(mockFindUnique).toHaveBeenCalledWith({
      where: { id: 1 },
      select: {
        name: true,
        developers: true,
        aboutTheGame: true,
        genres: true,
        tags: true,
      },
    })
    expect(mockGenerateContent).toHaveBeenCalled()
  })
})
