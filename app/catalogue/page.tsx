'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

import { CatalogueHero } from './components/CatalogueHero'
import { CatalogueNav } from './components/CatalogueNav'
import { CatalogueResultsPanel } from './components/CatalogueResultsPanel'
import { FilterSidebar } from './components/FilterSidebar'
import { useCatalogueGames } from './hooks/useCatalogueGames'
import { useCatalogueParams } from './hooks/useCatalogueParams'
import { useInfiniteCatalogue } from './hooks/useInfiniteCatalogue'

/**
 * Client-side catalogue view wiring filters, search params, and results.
 */
function CatalogueContent() {
  const { data: session, status } = useSession()
  const [searchInput, setSearchInput] = useState('')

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
    // Debounce URL updates to avoid excessive requests while typing.
    const timeoutId = setTimeout(() => {
      const currentQ = searchParams.get('q') ?? ''
      const trimmedInput = searchInput.trim()

      if (trimmedInput === currentQ) {
        return
      }

      updateParam('q', trimmedInput || undefined)
    }, 350)

    return () => clearTimeout(timeoutId)
  }, [searchInput, searchParams, updateParam])

  return (
    <main
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
      }}
    >
      <CatalogueNav session={session} status={status} />
      <CatalogueHero searchInput={searchInput} onSearchChange={setSearchInput} />

      <section
        id="catalogue"
        style={{
          padding: '0 32px 96px',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gap: 20,
            gridTemplateColumns: '280px 1fr',
            alignItems: 'start',
          }}
          className="catalogue-layout"
        >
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
            options={{
              genres: gamesState.filterMeta?.genres ? Object.keys(gamesState.filterMeta.genres).sort() : undefined,
              tags: gamesState.filterMeta?.tags ? Object.keys(gamesState.filterMeta.tags).sort() : undefined,
            }}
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

      <style jsx>{`
        @media (max-width: 1020px) {
          .catalogue-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  )
}

/**
 * Catalogue route entry with a Suspense fallback for async hooks.
 */
export default function CataloguePage() {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: 'center', color: '#f5f2ff' }}>Loading catalogue...</div>}>
      <CatalogueContent />
    </Suspense>
  )
}