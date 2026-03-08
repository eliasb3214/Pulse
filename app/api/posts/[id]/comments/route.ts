/**
 * POST /api/posts/[id]/comments
 * Add a comment to a post (requires authentication).
 */
import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authConfig } from '../../../../../lib/auth'
import prisma from '../../../../../lib/prisma'
import { createSasUrl } from '../../../../../lib/blob'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const { id } = await params
    const session = await getServerSession(authConfig)
    const email = session?.user?.email

    if (!session || !session.user || !email) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    const comment =
      body && typeof body === 'object'
        ? (body as { comment?: unknown }).comment
        : undefined

    if (!comment || typeof comment !== 'string' || !comment.trim()) {
      return Response.json({ error: 'Comment is required' }, { status: 400 })
    }

    const post = await prisma.customerPost.findUnique({ where: { id } })
    if (!post) {
      return Response.json({ error: 'Post not found' }, { status: 404 })
    }

    const customer = await prisma.customer.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: session.user.name?.trim() || email.split('@')[0] || null,
        profilePictureUrl: session.user.image ?? null,
        profilePictureMime: null,
      },
      select: { id: true },
    })

    const createdComment = await prisma.comment.create({
      data: {
        postId: id,
        customerId: customer.id,
        comment: comment.trim(),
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

    const result = createdComment.customer.profilePictureUrl
      ? {
          ...createdComment,
          customer: {
            ...createdComment.customer,
            profilePictureUrl: createSasUrl(createdComment.customer.profilePictureUrl),
          },
        }
      : createdComment

    return Response.json(result, { status: 201 })
  } catch (error) {
    console.error('Add comment API error', { error })
    return Response.json({ error: 'Failed to add comment.' }, { status: 500 })
  }
}
