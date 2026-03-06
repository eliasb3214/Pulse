'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import styles from './styles.module.css'

import { CatalogueHero } from './components/CatalogueHero'
import { CatalogueNav } from './components/CatalogueNav'
import { CatalogueResultsPanel } from './components/CatalogueResultsPanel'
import { FilterSidebar } from './components/FilterSidebar'
import { useCatalogueGames } from './hooks/useCatalogueGames'
import { useCatalogueParams } from './hooks/useCatalogueParams'
import { useInfiniteCatalogue } from './hooks/useInfiniteCatalogue'
import type { GamesResponse } from './types'

const SEARCH_DEBOUNCE_MS = 300
const FILTER_META_QUERY = 'page=1&limit=1&filterMeta=true&metaOnly=true'

/**
 * Client-side catalogue view wiring filters, search params, and results.
 */
function CatalogueContent() {
  const { data: session, status } = useSession()
  const [searchInput, setSearchInput] = useState('')
  const [filterMeta, setFilterMeta] = useState<GamesResponse['filterMeta']>()
  const [isFilterMetaLoading, setIsFilterMetaLoading] = useState(true)

  const {
    searchParams,
    currentPage,
    currentSort,
    isInfiniteMode,
    requestQuery,
    updateParam,
    updateBooleanParam,
    goToPage,
  } = useCatalogueParams()

  const { gamesState, isLoading, error } = useCatalogueGames(requestQuery)

  const { visibleGames, setSentinelNode } = useInfiniteCatalogue({
    isInfiniteMode,
    currentPage,
    totalPages: gamesState.totalPages,
    games: gamesState.games,
    isLoading,
    error,
    goToPage,
  })

  const cards = isInfiniteMode ? visibleGames : gamesState.games
  const hasNoResults = !isLoading && !error && cards.length === 0

  useEffect(() => {
    setSearchInput(searchParams.get('q') ?? '')
  }, [searchParams])

  useEffect(() => {
    const controller = new AbortController()

    const loadFilterMeta = async () => {
      try {
        setIsFilterMetaLoading(true)
        const response = await fetch(`/api/games?${FILTER_META_QUERY}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Failed to load filter metadata')
        }

        const payload = (await response.json()) as { filterMeta?: GamesResponse['filterMeta'] }
        if (!controller.signal.aborted) {
          setFilterMeta(payload.filterMeta)
        }
      } catch (metadataError) {
        if (controller.signal.aborted) {
          return
        }
        console.error('Catalogue filter metadata fetch failed', { metadataError })
      } finally {
        if (!controller.signal.aborted) {
          setIsFilterMetaLoading(false)
        }
      }
    }

    loadFilterMeta()

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const currentQ = searchParams.get('q') ?? ''
    const trimmedInput = searchInput.trim()

    if (trimmedInput === currentQ) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      updateParam('q', trimmedInput || undefined)
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [searchInput, searchParams, updateParam])

  return (
    <main className={styles.catalogueMain}>
      <CatalogueNav session={session} status={status} />
      <CatalogueHero searchInput={searchInput} onSearchChange={setSearchInput} />

      <section id="catalogue" className={styles.sectionPadding}>
        <div className={`${styles.catalogueLayout} catalogue-layout`}>
          <FilterSidebar
            values={{
              genres: searchParams.get('genres') ?? '',
              categories: searchParams.get('categories') ?? '',
              tags: searchParams.get('tags') ?? '',
              minPrice: searchParams.get('minPrice') ?? '',
              maxPrice: searchParams.get('maxPrice') ?? '',
              windows: searchParams.get('windows') === 'true',
              mac: searchParams.get('mac') === 'true',
              linux: searchParams.get('linux') === 'true',
              discountOnly: searchParams.get('discountOnly') === 'true',
            }}
            onTextChange={updateParam}
            onBooleanChange={updateBooleanParam}
            options={
              isFilterMetaLoading
                ? { genres: undefined, tags: undefined }
                : filterMeta
                  ? {
                      genres: Object.keys(filterMeta.genres ?? {}).sort(),
                      tags: Object.keys(filterMeta.tags ?? {}).sort(),
                    }
                  : undefined
            }
          />

          <CatalogueResultsPanel
            isLoading={isLoading}
            error={error}
            gamesState={gamesState}
            cards={cards}
            hasNoResults={hasNoResults}
            currentSort={currentSort}
            isInfiniteMode={isInfiniteMode}
            currentPage={currentPage}
            onSortChange={(value) => updateParam('sort', value)}
            onModeToggle={() => updateParam('mode', isInfiniteMode ? 'pagination' : 'infinite')}
            searchParams={searchParams}
            updateParam={updateParam}
            onPrevious={() => goToPage(currentPage - 1)}
            onNext={() => goToPage(currentPage + 1)}
            setSentinelNode={setSentinelNode}
          />
        </div>
      </section>
    </main>
  )
}

/**
 * Catalogue route entry with a Suspense fallback for async hooks.
 */
export default function CataloguePage() {
  return (
    <Suspense fallback={<div className={`visually-center ${styles.centerPadding} ${styles.textEmphasis}`}>Loading catalogue...</div>}>
      <CatalogueContent />
    </Suspense>
  )
}