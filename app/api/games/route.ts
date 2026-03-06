import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import prisma from '../../../lib/prisma'
import { getFilterMeta, type FilterMeta } from './filterMeta'
import { parseGamesRequest } from './query'

const GAME_LIST_SELECT = {
  id: true,
  appId: true,
  name: true,
  website: true,
  releaseDate: true,
  userScore: true,
  positive: true,
  negative: true,
  createdAt: true,
  price: true,
  discount: true,
  developers: true,
  publishers: true,
  windows: true,
  mac: true,
  linux: true,
  peakCcu: true,
} as const satisfies Prisma.GameSelect

type CatalogueRow = Prisma.GameGetPayload<{ select: typeof GAME_LIST_SELECT }>

/**
 * Returns paginated catalogue games with search, sorting, and filters.
 */
export async function GET(request: Request) {
  try {
    const gameModel = getGameModel()
    const parsed = parseGamesRequest(new URL(request.url))

    let totalCount = 0
    let totalPages = 1
    let games: CatalogueRow[] = []

    if (!parsed.metaOnly) {
      const [countResult, gamesResult] = await Promise.all([
        gameModel.count({ where: parsed.where }),
        gameModel.findMany({
          where: parsed.where,
          orderBy: parsed.orderBy,
          take: parsed.limit,
          skip: parsed.skip,
          select: GAME_LIST_SELECT,
        }),
      ])

      totalCount = countResult
      games = gamesResult
      totalPages = Math.max(1, Math.ceil(totalCount / parsed.limit))
    }

    let filterMeta: FilterMeta | undefined

    if (parsed.includeFilterMeta) {
      filterMeta = await getFilterMeta({
        where: parsed.whereForFilterMeta,
        useUnfilteredCache: parsed.shouldUseUnfilteredFilterMetaCache,
        fetchRows: (where) => gameModel.findMany({ where, select: { genres: true, tags: true } }),
      })
    }

    if (parsed.metaOnly) {
      return NextResponse.json({ filterMeta })
    }

    return NextResponse.json({
      page: parsed.page,
      limit: parsed.limit,
      totalCount,
      totalPages,
      games,
      total: totalCount,
      filterMeta,
    })
  } catch (error) {
    console.error('Games API error', { error })
    return NextResponse.json({ error: 'Failed to load games.' }, { status: 500 })
  }
}

function getGameModel(): NonNullable<typeof prisma.game> {
  if (!prisma.game || typeof prisma.game.count !== 'function' || typeof prisma.game.findMany !== 'function') {
    throw new Error('Prisma client is not available')
  }

  return prisma.game
}
