/**
 * Tests for GET/POST /api/posts
 * Mocks Prisma + createSasUrl. GET: customerId required. POST: missing fields, not found, success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST } from '@/app/api/posts/route'

const asNextReq = (r: Request) => r as unknown as NextRequest

const mockFindMany = vi.fn()
const mockFindUnique = vi.fn()
const mockCreate = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customerPost: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
    customer: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}))

const { mockCreateSasUrl } = vi.hoisted(() => ({
  mockCreateSasUrl: vi.fn(),
}))
vi.mock('@/lib/blob', () => ({
  uploadBlob: vi.fn(),
  createSasUrl: (...args: unknown[]) => mockCreateSasUrl(...args),
}))

describe('GET /api/posts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when customerId query param is missing', async () => {
    const req = new Request('http://localhost/api/posts')
    const res = await GET(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId query param required')
    expect(mockFindMany).not.toHaveBeenCalled()
  })

  it('returns 400 when customerId is empty', async () => {
    const req = new Request('http://localhost/api/posts?customerId=')
    const res = await GET(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId query param required')
  })

  it('returns 200 with array of posts and signed URLs on success', async () => {
    const posts = [
      {
        id: 'post-1',
        customerId: 'cust-1',
        description: 'A post',
        imageUrl: 'https://blob.core.windows.net/container/post1.png',
        imageMime: 'image/png',
        createdAt: new Date(),
      },
    ]
    mockFindMany.mockResolvedValue(posts)
    mockCreateSasUrl.mockReturnValue('https://blob.core.windows.net/container/post1.png?sas=token')

    const req = new Request('http://localhost/api/posts?customerId=cust-1')
    const res = await GET(asNextReq(req))
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(Array.isArray(data)).toBe(true)
    expect(data).toHaveLength(1)
    expect(data[0].description).toBe('A post')
    expect(data[0].imageUrl).toBe('https://blob.core.windows.net/container/post1.png?sas=token')

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { customerId: 'cust-1' },
      orderBy: { createdAt: 'desc' },
    })
    expect(mockCreateSasUrl).toHaveBeenCalledWith(posts[0].imageUrl)
  })
})

describe('POST /api/posts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when customerId is missing', async () => {
    const formData = new FormData()
    formData.append('description', 'My post')
    const req = new Request('http://localhost/api/posts', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('customerId is required')
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('returns 400 when description is missing', async () => {
    const formData = new FormData()
    formData.append('customerId', 'cust-1')
    const req = new Request('http://localhost/api/posts', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('description is required')
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('returns 400 when description is empty or only whitespace', async () => {
    const formData = new FormData()
    formData.append('customerId', 'cust-1')
    formData.append('description', '   ')
    const req = new Request('http://localhost/api/posts', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('description is required')
  })

  it('returns 404 when customer is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const formData = new FormData()
    formData.append('customerId', 'unknown')
    formData.append('description', 'My post')
    const req = new Request('http://localhost/api/posts', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Customer not found')
    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: 'unknown' } })
    expect(mockCreate).not.toHaveBeenCalled()
  })

  it('returns 201 with post object on success', async () => {
    const newPost = {
      id: 'post-new',
      customerId: 'cust-1',
      description: 'My post',
      title: null,
      imageUrl: null,
      imageMime: null,
      createdAt: new Date(),
    }
    mockFindUnique.mockResolvedValue({ id: 'cust-1' })
    mockCreate.mockResolvedValue(newPost)

    const formData = new FormData()
    formData.append('customerId', 'cust-1')
    formData.append('description', '  My post  ')
    const req = new Request('http://localhost/api/posts', {
      method: 'POST',
      body: formData,
    })
    const res = await POST(asNextReq(req))
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.id).toBe('post-new')
    expect(data.customerId).toBe('cust-1')
    expect(data.description).toBe('My post')

    expect(mockFindUnique).toHaveBeenCalledWith({ where: { id: 'cust-1' } })
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        customerId: 'cust-1',
        description: 'My post',
        title: null,
        imageUrl: null,
        imageMime: null,
      },
    })
  })
})
