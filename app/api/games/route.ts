import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

import prisma from '../../../lib/prisma'

const MAX_SEARCH_LENGTH = 200

/**
 * Returns paginated catalogue games with search, sorting, and filters.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const page = parsePositiveInt(url.searchParams.get('page'), 1)
    const limit = clamp(parsePositiveInt(url.searchParams.get('limit'), 24), 1, 60)
    const skip = (page - 1) * limit

    let query = (url.searchParams.get('q') ?? '').trim()
    // Enforce search query length limit to prevent database issues
    if (query.length > MAX_SEARCH_LENGTH) {
      query = query.slice(0, MAX_SEARCH_LENGTH)
    }
    const sort = (url.searchParams.get('sort') ?? 'relevance').trim()

    const genres = readMultiValueParam(url.searchParams, 'genres')
    const categories = readMultiValueParam(url.searchParams, 'categories')
    const tags = readMultiValueParam(url.searchParams, 'tags')
    const excludeTags = readMultiValueParam(url.searchParams, 'excludeTags')

    const minPrice = parseOptionalNumber(url.searchParams.get('minPrice'))
    const maxPrice = parseOptionalNumber(url.searchParams.get('maxPrice'))

    const windows = parseOptionalBoolean(url.searchParams.get('windows'))
    const mac = parseOptionalBoolean(url.searchParams.get('mac'))
    const linux = parseOptionalBoolean(url.searchParams.get('linux'))
    const discountOnly = parseOptionalBoolean(url.searchParams.get('discountOnly'))
    const minMetacritic = parseOptionalNumber(url.searchParams.get('minMetacritic'))
    const minRecommendations = parseOptionalNumber(url.searchParams.get('minRecommendations'))
    const minPeakCcu = parseOptionalNumber(url.searchParams.get('minPeakCcu'))
    const hasEstimatedOwners = parseOptionalBoolean(url.searchParams.get('hasEstimatedOwners'))

    const andConditions: Prisma.GameWhereInput[] = []

    if (query) {
      andConditions.push({
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { aboutTheGame: { contains: query, mode: 'insensitive' } },
          { tags: { contains: query, mode: 'insensitive' } },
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

    if (excludeTags.length > 0) {
      // Add NOT conditions for each excluded tag
      andConditions.push({ AND: excludeTags.map((t) => ({ NOT: { tags: { contains: t, mode: 'insensitive' } } })) })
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
    if (minMetacritic !== undefined) {
      andConditions.push({ metacriticScore: { gte: Math.round(minMetacritic) } })
    }
    if (minRecommendations !== undefined) {
      andConditions.push({ recommendations: { gte: Math.round(minRecommendations) } })
    }
    if (minPeakCcu !== undefined) {
      andConditions.push({ peakCcu: { gte: Math.round(minPeakCcu) } })
    }
    if (hasEstimatedOwners === true) {
      andConditions.push({
        AND: [
          { estimatedOwners: { not: null } },
          { NOT: { estimatedOwners: '' } },
        ],
      })
    }

    const where = andConditions.length > 0 ? { AND: andConditions } : {}

    const orderBy = resolveOrderBy(sort, query)

    let totalCount: number
    let games: CatalogueRow[]

    if (prisma.game && typeof prisma.game.count === 'function' && typeof prisma.game.findMany === 'function') {
      const [countResult, gamesResult] = await Promise.all([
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
            headerImage: true,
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
          },
        }),
      ])

      totalCount = countResult as number
      games = gamesResult as CatalogueRow[]
    } else {
      throw new Error('Prisma client is not available')
    }
    const totalPages = Math.max(1, Math.ceil(totalCount / limit))
    // Optionally compute filter metadata counts for genres and tags.
    const includeFilterMeta = parseOptionalBoolean(url.searchParams.get('filterMeta')) === true
    let filterMeta: { genres?: Record<string, number>; tags?: Record<string, number> } | undefined

    if (includeFilterMeta) {
      // Build variants of the where clause that exclude active genre/tag filters so counts reflect available options.
      const baseAnd = andConditions.filter((c) => {
        // remove explicit genre/tag filters (heuristic: presence of 'genres' or 'tags' keys)
        const asAny = c as any
        if (!asAny) return true
          if (asAny.OR && Array.isArray(asAny.OR)) {
            // OR blocks for genres/tags
            if (asAny.OR.some((o: any) => Object.prototype.hasOwnProperty.call(o, 'genres'))) return false
            if (asAny.OR.some((o: any) => Object.prototype.hasOwnProperty.call(o, 'tags'))) return false
          }
          if (Object.prototype.hasOwnProperty.call(asAny, 'genres')) return false
          if (Object.prototype.hasOwnProperty.call(asAny, 'tags')) return false
        return true
      })

      const whereForMeta = baseAnd.length > 0 ? { AND: baseAnd } : {}

      // Fetch raw genre/tag fields for items matching current filters (excluding the specific filters themselves)
      const metaRows = await prisma.game.findMany({ where: whereForMeta, select: { genres: true, tags: true } })

      const genreCounts: Record<string, number> = {}
      const tagCounts: Record<string, number> = {}

      for (const row of metaRows) {
        if (row.genres) {
          row.genres.split(',').map((s: string) => s.trim()).filter(Boolean).forEach((g: string) => {
            genreCounts[g] = (genreCounts[g] ?? 0) + 1
          })
        }
        if (row.tags) {
          row.tags.split(',').map((s: string) => s.trim()).filter(Boolean).forEach((t: string) => {
            tagCounts[t] = (tagCounts[t] ?? 0) + 1
          })
        }
      }

      filterMeta = { genres: genreCounts, tags: tagCounts }
    }

    return NextResponse.json({
      page,
      limit,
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

type CatalogueRow = {
  id: number
  appId: number
  name: string
  website: string | null
  headerImage: string | null
  releaseDate: string | null
  price: number
  discount: number
  developers: string | null
  publishers: string | null
  windows: boolean
  mac: boolean
  linux: boolean
  peakCcu: number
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
  if (sort === 'relevance') {
    return [{ peakCcu: 'desc' }, { name: 'asc' } as any]
  }
  if (sort === 'price_desc') {
    return [{ price: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'newest') {
    return [{ releaseDate: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'highest_rated') {
    // userScore desc, then by total reviews desc
    return [{ userScore: 'desc' }, { positive: 'desc' }, { negative: 'asc' }, { name: 'asc' }]
  }
  if (sort === 'most_reviewed') {
    // sort by total reviews (positive+negative)
    // approximate by positive desc then negative desc
    return [{ positive: 'desc' }, { negative: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'hidden_gems') {
    // high userScore but low review count
    return [{ userScore: 'desc' }, { positive: 'asc' }, { negative: 'asc' }, { name: 'asc' }]
  }
  if (sort === 'recently_updated') {
    return [{ createdAt: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'shuffle') {
    // shuffle is handled client-side; provide a stable order server-side
    return [{ id: 'asc' }]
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
  if (sort === 'metacritic_desc') {
    return [{ metacriticScore: 'desc' }, { recommendations: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'recommendations_desc' || sort === 'popular') {
    return [{ recommendations: 'desc' }, { metacriticScore: 'desc' }, { name: 'asc' }]
  }
  if (sort === 'peak_ccu_desc') {
    return [{ peakCcu: 'desc' }, { name: 'asc' }]
  }
  // textual search fallback
  return [{ name: 'asc' }]
}
