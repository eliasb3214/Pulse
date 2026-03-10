import { Prisma } from '@prisma/client'

const FILTER_META_CACHE_TTL_MS = 5 * 60 * 1000

export type FilterMeta = {
  genres?: Record<string, number>
  tags?: Record<string, number>
}

type FilterMetaRow = {
  genres: string | null
  tags: string | null
}

type GetFilterMetaArgs = {
  where: Prisma.GameWhereInput
  useUnfilteredCache: boolean
  fetchRows: (where: Prisma.GameWhereInput) => Promise<FilterMetaRow[]>
}

let unfilteredFilterMetaCache: { value: FilterMeta; expiresAt: number } | null = null

/**
 * Builds genre/tag metadata counts from matching game rows.
 */
export async function getFilterMeta({ where, useUnfilteredCache, fetchRows }: GetFilterMetaArgs): Promise<FilterMeta> {
  if (useUnfilteredCache && unfilteredFilterMetaCache && unfilteredFilterMetaCache.expiresAt > Date.now()) {
    return unfilteredFilterMetaCache.value
  }

  const metaRows = await fetchRows(where)
  const genreCounts: Record<string, number> = {}
  const tagCounts: Record<string, number> = {}

  for (const row of metaRows) {
    addCounts(row.genres, genreCounts)
    addCounts(row.tags, tagCounts)
  }

  const filterMeta: FilterMeta = {
    genres: genreCounts,
    tags: tagCounts,
  }

  if (useUnfilteredCache) {
    unfilteredFilterMetaCache = {
      value: filterMeta,
      expiresAt: Date.now() + FILTER_META_CACHE_TTL_MS,
    }
  }

  return filterMeta
}

function addCounts(rawValues: string | null, target: Record<string, number>) {
  if (!rawValues) {
    return
  }

  for (const value of rawValues.split(',').map((entry) => entry.trim()).filter(Boolean)) {
    target[value] = (target[value] ?? 0) + 1
  }
}
