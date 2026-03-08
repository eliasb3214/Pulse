/**
 * Tests for GET/PATCH/DELETE /api/posts/[id]
 * Mocks Prisma + createSasUrl. Covers: not found, invalid description (PATCH), success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, PATCH, DELETE } from '@/app/api/posts/[id]/route'

const asNextReq = (r: Request) => r as unknown as NextRequest

const mockFindUnique = vi.fn()
const mockUpdate = vi.fn()
const mockDelete = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customerPost: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      update: (...args: unknown[]) => mockUpdate(...args),
      delete: (...args: unknown[]) => mockDelete(...args),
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

describe('GET /api/posts/[id]', () => {
  const postId = 'post-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 404 when post is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request('http://localhost/api/posts/xyz')
    const res = await GET(asNextReq(req), { params: Promise.resolve({ id: 'xyz' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Post not found')
    expect(mockFindUnique).toHaveBeenCalledWith({
      where: { id: 'xyz' },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            profilePictureUrl: true,
          },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            customer: {
              select: {
                id: true,
                name: true,
                profilePictureUrl: true,
              },
            },
          },
        },
      },
    })
  })

  it('returns 200 with post object on success', async () => {
    const post = {
      id: postId,
      customerId: 'cust-1',
      description: 'A post',
      imageUrl: null,
      imageMime: null,
      createdAt: new Date(),
      customer: {
        id: 'cust-1',
        name: 'Alice',
        email: 'alice@example.com',
        profilePictureUrl: null,
      },
      comments: [],
    }
    mockFindUnique.mockResolvedValue(post)

    const req = new Request(`http://localhost/api/posts/${postId}`)
    const res = await GET(asNextReq(req), { params: Promise.resolve({ id: postId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.id).toBe(postId)
    expect(data.description).toBe('A post')
  })

  it('returns 200 with signed imageUrl when post has image', async () => {
    const post = {
      id: postId,
      customerId: 'cust-1',
      description: 'A post',
      imageUrl: 'https://blob.core.windows.net/container/post.png',
      imageMime: 'image/png',
      createdAt: new Date(),
      customer: {
        id: 'cust-1',
        name: 'Alice',
        email: 'alice@example.com',
        profilePictureUrl: null,
      },
      comments: [],
    }
    mockFindUnique.mockResolvedValue(post)
    mockCreateSasUrl.mockReturnValue('https://blob.core.windows.net/container/post.png?sas=token')

    const req = new Request(`http://localhost/api/posts/${postId}`)
    const res = await GET(asNextReq(req), { params: Promise.resolve({ id: postId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.imageUrl).toBe('https://blob.core.windows.net/container/post.png?sas=token')
    expect(mockCreateSasUrl).toHaveBeenCalledWith(post.imageUrl)
  })
})

describe('PATCH /api/posts/[id]', () => {
  const postId = 'post-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when description is empty or invalid', async () => {
    mockFindUnique.mockResolvedValue({ id: postId, customerId: 'cust-1' })
    const req = new Request(`http://localhost/api/posts/${postId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: '' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: postId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('description must be a non-empty string')
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it('returns 400 when description is only whitespace', async () => {
    mockFindUnique.mockResolvedValue({ id: postId, customerId: 'cust-1' })
    const req = new Request(`http://localhost/api/posts/${postId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: '   ' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: postId }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('description must be a non-empty string')
  })

  it('returns 404 when post is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/posts/unknown`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'New desc' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: 'unknown' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Post not found')
    expect(mockUpdate).not.toHaveBeenCalled()
  })

  it('returns 200 with updated post on success', async () => {
    const updatedPost = {
      id: postId,
      customerId: 'cust-1',
      description: 'Updated description',
      title: null,
      imageUrl: null,
      imageMime: null,
      createdAt: new Date(),
    }
    mockFindUnique.mockResolvedValue({ id: postId, customerId: 'cust-1' })
    mockUpdate.mockResolvedValue(updatedPost)

    const req = new Request(`http://localhost/api/posts/${postId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: '  Updated description  ' }),
    })
    const res = await PATCH(asNextReq(req), { params: Promise.resolve({ id: postId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.description).toBe('Updated description')
    expect(mockUpdate).toHaveBeenCalledWith({
      where: { id: postId },
      data: { description: 'Updated description' },
    })
  })
})

describe('DELETE /api/posts/[id]', () => {
  const postId = 'post-123'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 404 when post is not found', async () => {
    mockFindUnique.mockResolvedValue(null)
    const req = new Request(`http://localhost/api/posts/unknown`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: 'unknown' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Post not found')
    expect(mockDelete).not.toHaveBeenCalled()
  })

  it('returns 200 on success', async () => {
    mockFindUnique.mockResolvedValue({ id: postId })
    mockDelete.mockResolvedValue(undefined)

    const req = new Request(`http://localhost/api/posts/${postId}`)
    const res = await DELETE(asNextReq(req), { params: Promise.resolve({ id: postId }) })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.ok).toBe(true)
    expect(mockDelete).toHaveBeenCalledWith({ where: { id: postId } })
  })
})
