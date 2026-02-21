/**
 * Tests for GET/PATCH/DELETE /api/lists/[id]
 * Mocks Prisma. Covers: not found, invalid name (PATCH), success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, PATCH, DELETE } from '@/app/api/lists/[id]/route'

const asNextReq = (r: Request) => r as unknown as NextRequest

const mockFindUnique = vi.fn()
const mockUpdate = vi.fn()
const mockDelete = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customerList: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
      delete: (...args: unknown[]) => mockDelete(...args),
    },
  },
}))

describe('GET /api/lists/[id]', () => {
  const listId = 'list-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 404 when list is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request('http://localhost/api/lists/xyz')
    const res = await GET(asNextReq(req), { params: Promise.resolve({ id: 'xyz' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('List not found')
    expect(mockFindUnique).toHaveBeenCalledWith({
      where: { id: 'xyz' },
      include: { listGames: { include: { game: true } } },
    })
  })

  it('returns 200 with list object on success', async () => {
    const list = {
      id: listId,
      customerId: 'cust-1',
      name: 'Favorites',
      createdAt: new Date(),
      listGames: [],
    }
    mockFindUnique.mockResolvedValue(list)

    const req = new Request(`http://localhost/api/lists/${listId}`)
    const res = await GET(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.id).toBe(listId)
    expect(data.name).toBe('Favorites')
    expect(data.customerId).toBe('cust-1')
  })
})

describe('PATCH /api/lists/[id]', () => {
  const listId = 'list-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when name is empty or invalid', async () => {
    mockFindUnique.mockResolvedValue({ id: listId })
    const req = new Request(`http://localhost/api/lists/${listId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('name must be a non-empty string')
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it('returns 400 when name is only whitespace', async () => {
    mockFindUnique.mockResolvedValue({ id: listId })
    const req = new Request(`http://localhost/api/lists/${listId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '   ' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('name must be a non-empty string')
  })

  it('returns 400 when name is not a string', async () => {
    mockFindUnique.mockResolvedValue({ id: listId })
    const req = new Request(`http://localhost/api/lists/${listId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 123 }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('name must be a non-empty string')
  })

  it('returns 400 for invalid JSON body', async () => {
    mockFindUnique.mockResolvedValue({ id: listId })
    const req = new Request(`http://localhost/api/lists/${listId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Invalid request body')
  })

  it('returns 404 when list is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/lists/unknown`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'New Name' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: 'unknown' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('List not found')
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it('returns 200 with updated list on success', async () => {
    const updatedList = {
      id: listId,
      customerId: 'cust-1',
      name: 'New Name',
      createdAt: new Date(),
    }
    mockFindUnique.mockResolvedValue({ id: listId })
    mockUpdate.mockResolvedValue(updatedList)

    const req = new Request(`http://localhost/api/lists/${listId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '  New Name  ' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.name).toBe('New Name')
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: listId },
      data: { name: 'New Name' },
    })
  })
})

describe('DELETE /api/lists/[id]', () => {
  const listId = 'list-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 404 when list is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/lists/unknown`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: 'unknown' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('List not found')
    expect(mockDelete).not.toHaveBeenCalled()
  })

  it('returns 200 on success', async () => {
    mockFindUnique.mockResolvedValue({ id: listId })
    mockDelete.mockResolvedValue(undefined)

    const req = new Request(`http://localhost/api/lists/${listId}`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: listId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.ok).toBe(true)
    expect(mockDelete).toHaveBeenCalledWith({ where: { id: listId } })
  })
})
