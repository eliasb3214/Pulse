/**
 * Tests for GET/POST /api/lists
 * Mocks Prisma. GET: customerId required. POST: invalid body, customer not found, success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/lists/route'

const asNextReq = (r: Request) => r as unknown as NextRequest

const mockFindMany = vi.fn()
const mockFindUnique = vi.fn()
const mockCreate = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customerList: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
    customer: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}))

describe('GET /api/lists', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when customerId query param is missing', async () => {
    const req = new Request('http://localhost/api/lists')
    const res = await GET(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId query param required')
    expect(mockFindMany).not.toHaveBeenCalled()
  })

  it('returns 400 when customerId is empty string', async () => {
    const req = new Request('http://localhost/api/lists?customerId=')
    const res = await GET(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId query param required')
    expect(mockFindMany).not.toHaveBeenCalled()
  })

  it('returns 200 with array of lists on success', async () => {
    const lists = [
      {
        id: 'list-1',
        customerId: 'cust-1',
        name: 'Favorites',
        createdAt: new Date(),
        listGames: [],
      },
    ]
    mockFindMany.mockResolvedValue(lists)

    const req = new Request('http://localhost/api/lists?customerId=cust-1')
    const res = await GET(asNextReq(req))
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(Array.isArray(data)).toBe(true)
    expect(data).toHaveLength(1)
    expect(data[0].name).toBe('Favorites')
    expect(data[0].customerId).toBe('cust-1')

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { customerId: 'cust-1' },
      orderBy: { createdAt: 'desc' },
      include: { listGames: { include: { game: true } } },
    })
  })
})

describe('POST /api/lists', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when body is missing customerId', async () => {
    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'My List' }),
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId is required')
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('returns 400 when customerId is not a string', async () => {
    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 123, name: 'My List' }),
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId is required')
  })

  it('returns 400 when body is missing name', async () => {
    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 'cust-1' }),
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('name is required')
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('returns 400 when name is empty or only whitespace', async () => {
    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 'cust-1', name: '   ' }),
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('name is required')
  })

  it('returns 400 for invalid JSON body', async () => {
    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Invalid request body')
  })

  it('returns 404 when customer is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 'unknown', name: 'My List' }),
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Customer not found')
    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: 'unknown' } })
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('returns 201 with list object on success', async () => {
    const newList = {
      id: 'list-new',
      customerId: 'cust-1',
      name: 'My List',
      createdAt: new Date(),
    }
    mockFindUnique.mockResolvedValue({ id: 'cust-1' })
    mockCreate.mockResolvedValue(newList)

    const req = new Request('http://localhost/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: 'cust-1', name: '  My List  ' }),
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.id).toBe('list-new')
    expect(data.customerId).toBe('cust-1')
    expect(data.name).toBe('My List')

    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: 'cust-1' } })
    expect(mockCreate).toHaveBeenCalledWith({
      data: { customerId: 'cust-1', name: 'My List' },
    })
  })
})
