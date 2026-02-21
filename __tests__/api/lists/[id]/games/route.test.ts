/**
 * Tests for POST/DELETE /api/lists/[id]/games
 * Mocks Prisma. POST: invalid gameId, list/game not found, duplicate (409), success.
 * DELETE: invalid gameId, game not in list, success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST, DELETE } from '@/app/api/lists/[id]/games/route'

/** Cast Request to NextRequest for route handlers that expect it */
const asNextReq = (r: Request) => r as unknown as NextRequest

const mockListFindUnique = vi.fn()
const mockGameFindUnique = vi.fn()
const mockListGameItemCreate = vi.fn()
const mockListGameItemDeleteMany = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customerList: {
      findUnique: (...args: unknown[]) => mockListFindUnique(...args),
    },
    game: {
      findUnique: (...args: unknown[]) => mockGameFindUnique(...args),
    },
    listGameItem: {
      create: (...args: unknown[]) => mockListGameItemCreate(...args),
      deleteMany: (...args: unknown[]) => mockListGameItemDeleteMany(...args),
    },
  },
}))

describe('POST /api/lists/[id]/games', () => {
  const listId = 'list-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when gameId is missing', async () => {
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId must be a positive integer')
    expect(mockListFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is not a number', async () => {
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: '1' }),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId must be a positive integer')
  })

  it('returns 400 when gameId is less than 1', async () => {
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 0 }),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId must be a positive integer')
  })

  it('returns 400 for invalid JSON body', async () => {
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Invalid request body')
  })

  it('returns 404 when list is not found', async () => {
    mockListFindUnique.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 1 }),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('List not found')
    expect(mockListFindUnique).toHaveBeenCalledWith({ where: { id: listId } })
    expect(mockGameFindUnique).not.toHaveBeenCalled()
  })

  it('returns 404 when game is not found', async () => {
    mockListFindUnique.mockResolvedValue({ id: listId })
    mockGameFindUnique.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 999 }),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Game not found')
    expect(mockGameFindUnique).toHaveBeenCalledWith({ where: { id: 999 } })
    expect(mockListGameItemCreate).not.toHaveBeenCalled()
  })

  it('returns 409 when game already in list', async () => {
    mockListFindUnique.mockResolvedValue({ id: listId })
    mockGameFindUnique.mockResolvedValue({ id: 1 })
    mockListGameItemCreate.mockRejectedValue(new Error('Unique constraint failed'))
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 1 }),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(409)
    const data = await res.json()
    expect(data.error).toBe('Game already in list')
  })

  it('returns 201 with list and games on success', async () => {
    const listWithGames = {
      id: listId,
      customerId: 'cust-1',
      name: 'Favorites',
      listGames: [{ gameId: 1, game: { id: 1, name: 'Test Game' } }],
    }
    mockListFindUnique.mockResolvedValue({ id: listId })
    mockGameFindUnique.mockResolvedValue({ id: 1 })
    mockListGameItemCreate.mockResolvedValue(undefined)
    mockListFindUnique.mockResolvedValueOnce({ id: listId }).mockResolvedValueOnce(listWithGames)
    const req = new Request(`http://localhost/api/lists/${listId}/games`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId: 1 }),
    })
    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.id).toBe(listId)
    expect(data.listGames).toBeDefined()
    expect(mockListGameItemCreate).toHaveBeenCalledWith({
      data: { listId, gameId: 1 },
    })
  })
})

describe('DELETE /api/lists/[id]/games', () => {
  const listId = 'list-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when gameId query param is missing', async () => {
    const req = new Request(`http://localhost/api/lists/${listId}/games`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId query param required (positive integer)')
    expect(mockListGameItemDeleteMany).not.toHaveBeenCalled()
  })

  it('returns 400 when gameId is invalid', async () => {
    const req = new Request(`http://localhost/api/lists/${listId}/games?gameId=abc`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('gameId query param required (positive integer)')
  })

  it('returns 404 when game not in list', async () => {
    mockListGameItemDeleteMany.mockResolvedValue({ count: 0 })
    const req = new Request(`http://localhost/api/lists/${listId}/games?gameId=1`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Game not in list')
    expect(mockListGameItemDeleteMany).toHaveBeenCalledWith({
      where: { listId, gameId: 1 },
    })
  })

  it('returns 200 on success', async () => {
    mockListGameItemDeleteMany.mockResolvedValue({ count: 1 })
    const req = new Request(`http://localhost/api/lists/${listId}/games?gameId=1`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.ok).toBe(true)
    expect(mockListGameItemDeleteMany).toHaveBeenCalledWith({
      where: { listId, gameId: 1 },
    })
  })
})
