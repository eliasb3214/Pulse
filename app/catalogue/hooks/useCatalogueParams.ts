'use client'

import { useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

import { DEFAULT_PAGE_SIZE } from '../constants'

const MAX_SEARCH_LENGTH = 200

/**
 * Manages catalogue URL query params (pagination, sorting, filters) and helpers to update them.
 */
export function useCatalogueParams() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentPage = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1)
  const currentSort = searchParams.get('sort') ?? 'relevance'
  const isInfiniteMode = searchParams.get('mode') !== 'pagination'

  const requestQuery = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString())

    if (!params.get('page')) {
      params.set('page', '1')
    }
    if (!params.get('limit')) {
      params.set('limit', String(DEFAULT_PAGE_SIZE))
    }
    if (!params.get('sort')) {
      params.set('sort', 'relevance')
    }

    // Request server-side filter metadata (genres/tags) to enable dropdown options
    params.set('filterMeta', 'true')

    return params.toString()
  }, [searchParams])

  const updateParam = (key: string, value?: string, resetPage = true) => {
    const nextParams = new URLSearchParams(searchParams.toString())

    if (value && value.trim().length > 0) {
      // Enforce search query length limit
      const limitedValue = key === 'q' && value.length > MAX_SEARCH_LENGTH ? value.slice(0, MAX_SEARCH_LENGTH) : value
      nextParams.set(key, limitedValue)
    } else {
      nextParams.delete(key)
    }

    if (resetPage) {
      nextParams.set('page', '1')
    }

    router.replace(`/catalogue?${nextParams.toString()}`, { scroll: false })
  }

  const updateBooleanParam = (key: string, enabled: boolean) => {
    updateParam(key, enabled ? 'true' : undefined)
  }

  const goToPage = (page: number) => {
    const safePage = Math.max(page, 1)
    const nextParams = new URLSearchParams(searchParams.toString())
    nextParams.set('page', String(safePage))
    router.replace(`/catalogue?${nextParams.toString()}`, { scroll: false })
  }

  return {
    searchParams,
    currentPage,
    currentSort,
    isInfiniteMode,
    requestQuery,
    updateParam,
    updateBooleanParam,
    goToPage,
  }
}