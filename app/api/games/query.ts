import { Prisma } from '@prisma/client'

const MAX_SEARCH_LENGTH = 200
const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 24
const MAX_LIMIT = 60

type QueryConditionSets = {
  all: Prisma.GameWhereInput[]
  forFilterMeta: Prisma.GameWhereInput[]
}

export type ParsedGamesRequest = {
  page: number
  limit: number
  skip: number
  where: Prisma.GameWhereInput
  whereForFilterMeta: Prisma.GameWhereInput
  shouldUseUnfilteredFilterMetaCache: boolean
  orderBy: Prisma.Enumerable<Prisma.GameOrderByWithRelationInput>
  includeFilterMeta: boolean
  metaOnly: boolean
}

/**
 * Parses catalogue query params and builds Prisma-ready filters/orderings.
 */
export function parseGamesRequest(url: URL): ParsedGamesRequest {
  const page = parsePositiveInt(url.searchParams.get('page'), DEFAULT_PAGE)
  const limit = clamp(parsePositiveInt(url.searchParams.get('limit'), DEFAULT_LIMIT), 1, MAX_LIMIT)
  const skip = (page - 1) * limit

  let query = (url.searchParams.get('q') ?? '').trim()
  if (query.length > MAX_SEARCH_LENGTH) {
    query = query.slice(0, MAX_SEARCH_LENGTH)
  }

  const sort = (url.searchParams.get('sort') ?? 'relevance').trim()
  const includeFilterMeta = parseOptionalBoolean(url.searchParams.get('filterMeta')) === true
  const metaOnly = parseOptionalBoolean(url.searchParams.get('metaOnly')) === true

  const conditions = buildConditions(url.searchParams, query)
  const where: Prisma.GameWhereInput = conditions.all.length > 0 ? { AND: conditions.all } : {}
  const whereForFilterMeta: Prisma.GameWhereInput =
    conditions.forFilterMeta.length > 0 ? { AND: conditions.forFilterMeta } : {}

  return {
    page,
    limit,
    skip,
    where,
    whereForFilterMeta,
    shouldUseUnfilteredFilterMetaCache: conditions.forFilterMeta.length === 0,
    orderBy: resolveOrderBy(sort),
    includeFilterMeta,
    metaOnly,
  }
}

function buildConditions(searchParams: URLSearchParams, query: string): QueryConditionSets {
  const all: Prisma.GameWhereInput[] = []
  const forFilterMeta: Prisma.GameWhereInput[] = []

  const addCondition = (condition: Prisma.GameWhereInput, includeInFilterMeta = true) => {
    all.push(condition)
    if (includeInFilterMeta) {
      forFilterMeta.push(condition)
    }
  }

  const genres = readMultiValueParam(searchParams, 'genres')
  const categories = readMultiValueParam(searchParams, 'categories')
  const tags = readMultiValueParam(searchParams, 'tags')
  const excludeTags = readMultiValueParam(searchParams, 'excludeTags')

  const minPrice = parseOptionalNumber(searchParams.get('minPrice'))
  const maxPrice = parseOptionalNumber(searchParams.get('maxPrice'))

  const windows = parseOptionalBoolean(searchParams.get('windows'))
  const mac = parseOptionalBoolean(searchParams.get('mac'))
  const linux = parseOptionalBoolean(searchParams.get('linux'))
  const discountOnly = parseOptionalBoolean(searchParams.get('discountOnly'))
  const minMetacritic = parseOptionalNumber(searchParams.get('minMetacritic'))
  const minRecommendations = parseOptionalNumber(searchParams.get('minRecommendations'))
  const minPeakCcu = parseOptionalNumber(searchParams.get('minPeakCcu'))
  const hasEstimatedOwners = parseOptionalBoolean(searchParams.get('hasEstimatedOwners'))

  if (query) {
    addCondition({
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { aboutTheGame: { contains: query, mode: 'insensitive' } },
        { tags: { contains: query, mode: 'insensitive' } },
      ],
    })
  }

  if (genres.length > 0) {
    addCondition({ OR: genres.map((genre) => ({ genres: { contains: genre, mode: 'insensitive' } })) }, false)
  }

  if (categories.length > 0) {
    addCondition({ OR: categories.map((category) => ({ categories: { contains: category, mode: 'insensitive' } })) })
  }

  if (tags.length > 0) {
    addCondition({ OR: tags.map((tag) => ({ tags: { contains: tag, mode: 'insensitive' } })) }, false)
  }

  if (excludeTags.length > 0) {
    addCondition({
      AND: excludeTags.map((tag) => ({ NOT: { tags: { contains: tag, mode: 'insensitive' } } })),
    })
  }

  if (minPrice !== undefined) {
    addCondition({ price: { gte: minPrice } })
  }

  if (maxPrice !== undefined) {
    addCondition({ price: { lte: maxPrice } })
  }

  if (windows !== undefined) {
    addCondition({ windows })
  }

  if (mac !== undefined) {
    addCondition({ mac })
  }

  if (linux !== undefined) {
    addCondition({ linux })
  }

  if (discountOnly === true) {
    addCondition({ discount: { gt: 0 } })
  }

  if (minMetacritic !== undefined) {
    addCondition({ metacriticScore: { gte: Math.round(minMetacritic) } })
  }

  if (minRecommendations !== undefined) {
    addCondition({ recommendations: { gte: Math.round(minRecommendations) } })
  }

  if (minPeakCcu !== undefined) {
    addCondition({ peakCcu: { gte: Math.round(minPeakCcu) } })
  }

  if (hasEstimatedOwners === true) {
    addCondition({
      AND: [
        { estimatedOwners: { not: null } },
        { NOT: { estimatedOwners: '' } },
      ],
    })
  }

  return {
    all,
    forFilterMeta,
  }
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
 */
function resolveOrderBy(sort: string): Prisma.Enumerable<Prisma.GameOrderByWithRelationInput> {
  if (sort === 'price_asc') {
    return [{ price: 'asc' }, { name: 'asc' }]
  }

  if (sort === 'relevance') {
    return [{ peakCcu: 'desc' }, { name: 'asc' }]
  }

  if (sort === 'price_desc') {
    return [{ price: 'desc' }, { name: 'asc' }]
  }

  if (sort === 'newest') {
    return [{ releaseDate: 'desc' }, { name: 'asc' }]
  }

  if (sort === 'highest_rated') {
    return [{ userScore: 'desc' }, { positive: 'desc' }, { negative: 'asc' }, { name: 'asc' }]
  }

  if (sort === 'most_reviewed') {
    return [{ positive: 'desc' }, { negative: 'desc' }, { name: 'asc' }]
  }

  if (sort === 'hidden_gems') {
    return [{ userScore: 'desc' }, { positive: 'asc' }, { negative: 'asc' }, { name: 'asc' }]
  }

  if (sort === 'recently_updated') {
    return [{ createdAt: 'desc' }, { name: 'asc' }]
  }

  if (sort === 'shuffle') {
    // Shuffle is handled client-side; provide a stable order server-side.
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

  return [{ name: 'asc' }]
}
