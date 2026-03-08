/**
 * GET /api/posts-feed
 * Returns paginated list of all posts.
 */
import { NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'
import { createSasUrl } from '../../../lib/blob'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const page = Math.max(1, Number.parseInt(url.searchParams.get('page') ?? '1', 10) || 1)
    const limit = 10
    const skip = (page - 1) * limit

    const totalCount = await prisma.customerPost.count()
    const totalPages = Math.max(1, Math.ceil(totalCount / limit))

    const posts = await prisma.customerPost.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip,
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

    const postsWithSignedUrls = posts.map((post) => ({
      ...post,
      imageUrl: post.imageUrl ? createSasUrl(post.imageUrl) : null,
      customer: {
        ...post.customer,
        profilePictureUrl: post.customer.profilePictureUrl
          ? createSasUrl(post.customer.profilePictureUrl)
          : null,
      },
    }))

    return NextResponse.json({
      page,
      limit,
      totalCount,
      totalPages,
      posts: postsWithSignedUrls,
    })
  } catch (error) {
    console.error('Posts feed API error', { error })
    return NextResponse.json({ error: 'Failed to load posts.' }, { status: 500 })
  }
}
