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

    const conditions: Prisma.Sql[] = []

    if (query) {
      conditions.push(
        Prisma.sql`to_tsvector('english', coalesce("name", '') || ' ' || coalesce("aboutTheGame", '')) @@ websearch_to_tsquery('english', ${query})`
      )
    }

    addContainsFilter(conditions, 'genres', genres)
    addContainsFilter(conditions, 'categories', categories)
    addContainsFilter(conditions, 'tags', tags)

    if (minPrice !== undefined) {
      conditions.push(Prisma.sql`"price" >= ${minPrice}`)
    }
    if (maxPrice !== undefined) {
      conditions.push(Prisma.sql`"price" <= ${maxPrice}`)
    }

    if (windows !== undefined) {
      conditions.push(Prisma.sql`"windows" = ${windows}`)
    }
    if (mac !== undefined) {
      conditions.push(Prisma.sql`"mac" = ${mac}`)
    }
    if (linux !== undefined) {
      conditions.push(Prisma.sql`"linux" = ${linux}`)
    }

    if (discountOnly === true) {
      conditions.push(Prisma.sql`"discount" > 0`)
    }

    const whereSql =
      conditions.length > 0
        ? Prisma.sql`WHERE ${Prisma.join(conditions, ` AND `)}`
        : Prisma.empty

    const orderBySql = resolveOrderBySql(sort, query)

    const [countRows, games] = await Promise.all([
      prisma.$queryRaw<{ total_count: number }[]>`
        SELECT COUNT(*)::int AS total_count
        FROM "Game"
        ${whereSql}
      `,
      prisma.$queryRaw<CatalogueRow[]>`
        SELECT
          "id",
          "appId",
          "name",
          "website",
          "releaseDate",
          "price",
          "discount",
          "developers",
          "publishers",
          "windows",
          "mac",
          "linux"
        FROM "Game"
        ${whereSql}
        ORDER BY ${orderBySql}
        LIMIT ${limit}
        OFFSET ${skip}
      `,
    ])

    const totalCount = countRows[0]?.total_count ?? 0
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
 * Adds OR-based ILIKE filters for genre/category/tag values.
 */
function addContainsFilter(
  conditions: Prisma.Sql[],
  field: 'genres' | 'categories' | 'tags',
  values: string[]
) {
  if (values.length === 0) {
    return
  }

  const group = values.map((value) => buildContainsSql(field, value))
  conditions.push(Prisma.sql`(${Prisma.join(group, ` OR `)})`)
}

/**
 * Builds a case-insensitive contains filter for the requested field.
 */
function buildContainsSql(field: 'genres' | 'categories' | 'tags', value: string) {
  const wildcard = `%${value}%`

  if (field === 'genres') {
    return Prisma.sql`"genres" ILIKE ${wildcard}`
  }
  if (field === 'categories') {
    return Prisma.sql`"categories" ILIKE ${wildcard}`
  }
  return Prisma.sql`"tags" ILIKE ${wildcard}`
}

/**
 * Resolves the ORDER BY clause based on sort mode and optional query.
 */
function resolveOrderBySql(sort: string, query: string) {
  if (sort === 'price_asc') {
    return Prisma.sql`"price" ASC, "name" ASC`
  }
  if (sort === 'price_desc') {
    return Prisma.sql`"price" DESC, "name" ASC`
  }
  if (sort === 'newest') {
    return Prisma.sql`NULLIF("releaseDate", '') DESC NULLS LAST, "name" ASC`
  }
  if (sort === 'name_desc') {
    return Prisma.sql`"name" DESC`
  }
  if (sort === 'name_asc') {
    return Prisma.sql`"name" ASC`
  }
  if (sort === 'discount_desc') {
    return Prisma.sql`"discount" DESC, "price" ASC`
  }
  if (query) {
    return Prisma.sql`ts_rank_cd(to_tsvector('english', coalesce("name", '') || ' ' || coalesce("aboutTheGame", '')), websearch_to_tsquery('english', ${query})) DESC, "name" ASC`
  }
}
