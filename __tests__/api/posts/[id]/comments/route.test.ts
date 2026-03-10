/**
 * Tests for POST /api/posts/[id]/comments
 * Mocks session/auth + Prisma. Covers: unauthorized, invalid comment, post missing, success.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const asNextReq = (r: Request) => r as unknown as NextRequest

const mockGetServerSession = vi.fn()
vi.mock('next-auth', () => ({
  getServerSession: (...args: unknown[]) => mockGetServerSession(...args),
}))

vi.mock('@/lib/auth', () => ({
  authConfig: {},
}))

const mockPostFindUnique = vi.fn()
const mockCustomerUpsert = vi.fn()
const mockCommentCreate = vi.fn()
vi.mock('@/lib/prisma', () => ({
  default: {
    customerPost: {
      findUnique: (...args: unknown[]) => mockPostFindUnique(...args),
    },
    customer: {
      upsert: (...args: unknown[]) => mockCustomerUpsert(...args),
    },
    comment: {
      create: (...args: unknown[]) => mockCommentCreate(...args),
    },
  },
}))

const { mockCreateSasUrl } = vi.hoisted(() => ({
  mockCreateSasUrl: vi.fn(),
}))
vi.mock('@/lib/blob', () => ({
  createSasUrl: (...args: unknown[]) => mockCreateSasUrl(...args),
}))

import { POST } from '@/app/api/posts/[id]/comments/route'

describe('POST /api/posts/[id]/comments', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 401 when user is not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null)

    const req = new Request('http://localhost/api/posts/post-1/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment: 'Nice one!' }),
    })

    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: 'post-1' }) })
    expect(res.status).toBe(401)
    const data = await res.json()
    expect(data.error).toBe('Unauthorized')
    expect(mockPostFindUnique).not.toHaveBeenCalled()
  })

  it('returns 400 when comment is empty', async () => {
    mockGetServerSession.mockResolvedValue({
      user: {
        email: 'user@example.com',
      },
    })

    const req = new Request('http://localhost/api/posts/post-1/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment: '   ' }),
    })

    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: 'post-1' }) })
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBe('Comment is required')
    expect(mockCommentCreate).not.toHaveBeenCalled()
  })

  it('returns 404 when post does not exist', async () => {
    mockGetServerSession.mockResolvedValue({
      user: {
        email: 'user@example.com',
        name: 'User',
        image: null,
      },
    })
    mockPostFindUnique.mockResolvedValue(null)

    const req = new Request('http://localhost/api/posts/unknown/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment: 'Nice post!' }),
    })

    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: 'unknown' }) })
    expect(res.status).toBe(404)
    const data = await res.json()
    expect(data.error).toBe('Post not found')
    expect(mockCommentCreate).not.toHaveBeenCalled()
  })

  it('returns 201 with created comment on success', async () => {
    mockGetServerSession.mockResolvedValue({
      user: {
        email: 'user@example.com',
        name: 'User Example',
        image: null,
      },
    })
    mockPostFindUnique.mockResolvedValue({ id: 'post-1' })
    mockCustomerUpsert.mockResolvedValue({ id: 'cust-1' })

    const created = {
      id: 'comment-1',
      postId: 'post-1',
      customerId: 'cust-1',
      comment: 'Great post!',
      createdAt: new Date(),
      customer: {
        id: 'cust-1',
        name: 'User Example',
        profilePictureUrl: 'https://account.blob.core.windows.net/orion/avatar.png',
      },
    }
    mockCommentCreate.mockResolvedValue(created)
    mockCreateSasUrl.mockReturnValue('https://account.blob.core.windows.net/orion/avatar.png?sas=token')

    const req = new Request('http://localhost/api/posts/post-1/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comment: '  Great post!  ' }),
    })

    const res = await POST(asNextReq(req), { params: Promise.resolve({ id: 'post-1' }) })
    expect(res.status).toBe(201)
    const data = await res.json()
    expect(data.id).toBe('comment-1')
    expect(data.comment).toBe('Great post!')
    expect(data.customer.profilePictureUrl).toBe('https://account.blob.core.windows.net/orion/avatar.png?sas=token')

    expect(mockPostFindUnique).toHaveBeenCalledWith({ where: { id: 'post-1' } })
    expect(mockCustomerUpsert).toHaveBeenCalledWith({
      where: { email: 'user@example.com' },
      update: {},
      create: {
        email: 'user@example.com',
        name: 'User Example',
        profilePictureUrl: null,
        profilePictureMime: null,
      },
      select: { id: true },
    })
    expect(mockCommentCreate).toHaveBeenCalledWith({
      data: {
        postId: 'post-1',
        customerId: 'cust-1',
        comment: 'Great post!',
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            profilePictureUrl: true,
          },
        },
      },
    })
    expect(mockCreateSasUrl).toHaveBeenCalledWith('https://account.blob.core.windows.net/orion/avatar.png')
  })
})
