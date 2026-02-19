import { NextResponse } from 'next/server'

import prisma from '../../../lib/prisma'

export const runtime = 'nodejs'

/**
 * Returns all games seeded in the catalogue.
 */
export async function GET() {
  try {
    const games = await prisma.game.findMany({
      select: {
        id: true,
        name: true,
        headerImage: true,
      },
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json({ games })
  } catch (error) {
    console.error('Games API error', { error })
    return NextResponse.json({ error: 'Failed to load games.' }, { status: 500 })
  }
}
