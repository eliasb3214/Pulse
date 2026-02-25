import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import prisma from '../../../lib/prisma'

/**
 * Returns paginated catalogue games with search, sorting, and filters.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const page = parsePositiveInt(url.searchParams.get('page'), 1)
    const limit = clamp(parsePositiveInt(url.searchParams.get('limit'), 24), 1, 60)
    const skip = (page - 1) * limit

    const query = (url.searchParams.get('q') ?? '').trim()
    const sort = (url.searchParams.get('sort') ?? 'price_asc').trim()

    const genres = readMultiValueParam(url.searchParams, 'genres')
    const categories = readMultiValueParam(url.searchParams, 'categories')
    const tags = readMultiValueParam(url.searchParams, 'tags')

    const minPrice = parseOptionalNumber(url.searchParams.get('minPrice'))
    const maxPrice = parseOptionalNumber(url.searchParams.get('maxPrice'))

    const windows = parseOptionalBoolean(url.searchParams.get('windows'))
    const mac = parseOptionalBoolean(url.searchParams.get('mac'))
    const linux = parseOptionalBoolean(url.searchParams.get('linux'))
    const discountOnly = parseOptionalBoolean(url.searchParams.get('discountOnly'))

    const andConditions: Prisma.GameWhereInput[] = []

    if (query) {
      andConditions.push({
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { aboutTheGame: { contains: query, mode: 'insensitive' } },
        ],
      })
    }

    if (genres.length > 0) {
      andConditions.push({ OR: genres.map((g) => ({ genres: { contains: g, mode: 'insensitive' } })) })
    }
    if (categories.length > 0) {
      andConditions.push({ OR: categories.map((c) => ({ categories: { contains: c, mode: 'insensitive' } })) })
    }
    if (tags.length > 0) {
      andConditions.push({ OR: tags.map((t) => ({ tags: { contains: t, mode: 'insensitive' } })) })
    }

    if (minPrice !== undefined) {
      andConditions.push({ price: { gte: minPrice } })
    }
    if (maxPrice !== undefined) {
      andConditions.push({ price: { lte: maxPrice } })
    }

    if (windows !== undefined) {
      andConditions.push({ windows })
    }
    if (mac !== undefined) {
      andConditions.push({ mac })
    }
    if (linux !== undefined) {
      andConditions.push({ linux })
    }

    if (discountOnly === true) {
      andConditions.push({ discount: { gt: 0 } })
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {}

    const orderBy = resolveOrderBy(sort, query)

    let totalCount: number
    let games: CatalogueRow[]

    if (prisma.game && typeof prisma.game.count === 'function' && typeof prisma.game.findMany === 'function') {
      const results = await Promise.all([
        prisma.game.count({ where }),
        prisma.game.findMany({
          where,
          orderBy,
          take: limit,
          skip,
          select: {
            id: true,
            appId: true,
            name: true,
            website: true,
            releaseDate: true,
            price: true,
            discount: true,
            developers: true,
            publishers: true,
            windows: true,
            mac: true,
            linux: true,
          },
        }),
      ])

      totalCount = results[0] as number
      games = results[1] as CatalogueRow[]
    } else if (typeof prisma.$queryRaw === 'function') {
      const countRows = await prisma.$queryRaw<{ total_count: number }[]>`SELECT COUNT(*)::int AS total_count FROM "Game"`
      const gameRows = await prisma.$queryRaw<CatalogueRow[]>`SELECT "id","appId","name","website","releaseDate","price","discount","developers","publishers","windows","mac","linux" FROM "Game" LIMIT ${limit} OFFSET ${skip}`

      totalCount = countRows[0]?.total_count ?? 0
      games = gameRows as CatalogueRow[]
    } else {
      throw new Error('Prisma client is not available')
    }
    const totalPages = Math.max(1, Math.ceil(totalCount / limit))

    return NextResponse.json({
      page,
      limit,
      totalCount,
      totalPages,
      games,
    })
  } catch (error) {
    console.error('Games API error', { error })
    return NextResponse.json({ error: 'Failed to load games.' }, { status: 500 })
  }
}

type CatalogueRow = {
  id: number
  appId: number
  name: string
  website: string | null
  releaseDate: string | null
  price: number
  discount: number
  developers: string | null
  publishers: string | null
  windows: boolean
  mac: boolean
  linux: boolean
}

/**
 * Parses a positive integer from query params with a fallback value.
 */
function parsePositiveInt(value: string | null, fallback: number) {
  const parsed = Number.parseInt(value ?? '', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

/**
 * Parses a numeric query value or returns undefined if invalid.
 */
function parseOptionalNumber(value: string | null) {
  if (!value) {
    return undefined
  }
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

/**
 * Parses a boolean-like query value (true/false/1/0/yes/no).
 */
function parseOptionalBoolean(value: string | null) {
  if (!value) {
    return undefined
  }

  const normalized = value.toLowerCase()
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
    return true
  }
  if (normalized === 'false' || normalized === '0' || normalized === 'no') {
    return false
  }
  return undefined
}

/**
 * Clamps a value between min and max.
 */
function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Reads multi-value params from repeated keys or comma-separated lists.
 */
function readMultiValueParam(searchParams: URLSearchParams, key: string) {
  return searchParams
    .getAll(key)
    .flatMap((raw) => raw.split(','))
    .map((value) => value.trim())
    .filter(Boolean)
}

/**
 * Resolves Prisma `orderBy` based on sort mode.
 * Note: full-text ranking (ts_rank) requires raw SQL; here we fall back
 * to sensible Prisma orderings and a name fallback for textual queries.
 */
function resolveOrderBy(sort: string, query: string): Prisma.Enumerable<Prisma.GameOrderByWithRelationInput> {
  if (sort === 'price_asc') {
    return [{ price: 'asc' }, { name: 'asc' }]
  }
  if (sort === 'price_desc') {
    return [{ price: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'newest') {
    return [{ releaseDate: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'name_desc') {
    return [{ name: 'desc' }]
  }
  if (sort === 'name_asc') {
    return [{ name: 'asc' }]
  }
  if (sort === 'discount_desc') {
    return [{ discount: 'desc' }, { price: 'asc' }]
  }
  // textual search fallback
  return [{ name: 'asc' }]
}
