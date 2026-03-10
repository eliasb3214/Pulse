/**
 * Tests for GET /api/posts-feed
 * Mocks Prisma + createSasUrl. Covers pagination, URL signing, defaults, and error handling.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/posts-feed/route'
import prisma from '@/lib/prisma'

const mockCreateSasUrl = vi.fn()
vi.mock('@/lib/blob', () => ({
  createSasUrl: (...args: unknown[]) => mockCreateSasUrl(...args),
}))

vi.mock('@/lib/prisma', () => ({
  default: {
    customerPost: {
      count: vi.fn(),
      findMany: vi.fn(),
    },
  },
}))

const mockedPrisma = prisma as unknown as {
  customerPost: {
    count: ReturnType<typeof vi.fn>
    findMany: ReturnType<typeof vi.fn>
  }
}

describe('GET /api/posts-feed', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns paginated feed with signed post and avatar URLs', async () => {
    mockedPrisma.customerPost.count.mockResolvedValueOnce(15)
    mockedPrisma.customerPost.findMany.mockResolvedValueOnce([
      {
        id: 'post-1',
        title: 'Weekend picks',
        description: 'Try this game',
        imageUrl: 'https://account.blob.core.windows.net/orion/post.png',
        imageMime: 'image/png',
        createdAt: new Date('2026-03-06T10:00:00.000Z'),
        customerId: 'cust-1',
        customer: {
          id: 'cust-1',
          name: 'Elias',
          email: 'elias@example.com',
          profilePictureUrl: 'https://account.blob.core.windows.net/orion/avatar.png',
        },
      },
    ])
    mockCreateSasUrl.mockImplementation((url: string) => `${url}?sas=token`)

    const response = await GET(new Request('http://localhost:3000/api/posts-feed?page=2'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.page).toBe(2)
    expect(body.limit).toBe(10)
    expect(body.totalCount).toBe(15)
    expect(body.totalPages).toBe(2)
    expect(body.posts[0].imageUrl).toBe('https://account.blob.core.windows.net/orion/post.png?sas=token')
    expect(body.posts[0].customer.profilePictureUrl).toBe(
      'https://account.blob.core.windows.net/orion/avatar.png?sas=token'
    )

    expect(mockedPrisma.customerPost.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
      take: 10,
      skip: 10,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            profilePictureUrl: true,
          },
        },
      },
    })
  })

  it('falls back to page 1 for invalid page params', async () => {
    mockedPrisma.customerPost.count.mockResolvedValueOnce(0)
    mockedPrisma.customerPost.findMany.mockResolvedValueOnce([])

    const response = await GET(new Request('http://localhost:3000/api/posts-feed?page=abc'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.page).toBe(1)
    expect(body.totalPages).toBe(1)
    expect(body.posts).toEqual([])
  })

  it('returns 500 when database query fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    mockedPrisma.customerPost.count.mockRejectedValueOnce(new Error('db down'))

    const response = await GET(new Request('http://localhost:3000/api/posts-feed'))
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body).toEqual({ error: 'Failed to load posts.' })

    consoleErrorSpy.mockRestore()
  })
})
