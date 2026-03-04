/**
 * POST /api/posts/[id]/comments
 * Add a comment to a post (requires authentication).
 * NOTE: Requires Comment model to have postId and customerId fields.
 */
import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authConfig } from '../../../../../lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  try {
    const { id } = await params
    const session = await getServerSession(authConfig)

    if (!session || !session.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { comment } = body

    if (!comment || typeof comment !== 'string' || !comment.trim()) {
      return Response.json({ error: 'Comment is required' }, { status: 400 })
    }

    // TODO: Implement when Comment model is updated with postId and customerId
    return Response.json({
      error: 'Comments feature is being set up. Please check back soon.',
    }, { status: 501 })
  } catch (error) {
    console.error('Add comment API error', { error })
    return Response.json({ error: 'Failed to add comment.' }, { status: 500 })
  }
}
