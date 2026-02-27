import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'

/**
 * GET
 * Query: ?email=...
 * Returns the first customer matching that email.
 * This route is not actually used, i was just testing to see if i can use this route to get data from prisma
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const email = url.searchParams.get('email')

    if (!email || !email.trim()) {
      return NextResponse.json({ error: 'email query param required' }, { status: 400 })
    }

    const user = await prisma.customer.findFirst({
      where: { email },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch user' },
      { status: 500 }
    )
  }
}

/**
 * POST - Create a customer.
 * Body: { name: string, email: string, imgUrl?: string | null }
 * This route is not actually used, i was just testing to see if i can use this route to post customers to the db
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown
    const { name, email, imgUrl } = body as {
      name?: unknown
      email?: unknown
      imgUrl?: unknown
    }

    if (typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 })
    }

    if (typeof email !== 'string' || !email.trim()) {
      return NextResponse.json({ error: 'email is required' }, { status: 400 })
    }

    if (imgUrl !== undefined && imgUrl !== null && typeof imgUrl !== 'string') {
      return NextResponse.json({ error: 'imgUrl must be a string' }, { status: 400 })
    }

    const existing = await prisma.customer.findFirst({
      where: { email },
      select: { id: true },
    })

    if (existing) {
      return NextResponse.json({ error: 'email already exists' }, { status: 409 })
    }

    const user = await prisma.customer.create({
      data: {
        name,
        email,
        profilePictureMime: "image/webp",
        profilePictureUrl: imgUrl ?? null,
      },
    })

    return NextResponse.json({ success: true, user })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'User creation failed' },
      { status: 500 }
    )
  }
}

