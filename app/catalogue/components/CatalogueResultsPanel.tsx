'use client'

import { DEFAULT_PAGE_SIZE, SORT_OPTIONS } from '../constants'
import type { CatalogueGame, GamesResponse } from '../types'
import { useMemo, useState, useEffect } from 'react'
import { CatalogueSkeletonGrid } from './CatalogueSkeletonGrid'
import { GameCard } from './GameCard'
import { Pagination } from './Pagination'
import styles from './CatalogueResultsPanel.module.css'

type CatalogueResultsPanelProps = {
  isLoading: boolean
  error: string | null
  gamesState: GamesResponse
  cards: CatalogueGame[]
  hasNoResults: boolean
  currentSort: string
  isInfiniteMode: boolean
  currentPage: number
  onSortChange: (value: string) => void
  onModeToggle: () => void
  onPrevious: () => void
  onNext: () => void
  setSentinelNode: (node: HTMLDivElement | null) => void
  searchParams?: URLSearchParams | null
  updateParam?: (key: string, value?: string | undefined, resetPage?: boolean) => void
}

/**
 * Results grid wrapper with loading/error states and pagination or infinite controls.
 */
export function CatalogueResultsPanel({
  isLoading,
  error,
  gamesState,
  cards,
  hasNoResults,
  currentSort,
  isInfiniteMode,
  currentPage,
  onSortChange,
  onModeToggle,
  onPrevious,
  onNext,
  setSentinelNode,
  searchParams,
  updateParam,
}: CatalogueResultsPanelProps) {
  const [shuffledSeed, setShuffledSeed] = useState<number | null>(null)
  const isLoadingMoreInInfiniteMode = isInfiniteMode && isLoading && currentPage > 1 && cards.length > 0

  // Ensure we have a seed when sort mode is 'shuffle'. Persist seed in URL so shuffle is repeatable.
  // Use an effect to avoid calling `updateParam` (router.replace) during render.
  useEffect(() => {
    if (currentSort !== 'shuffle') return
    const existing = searchParams?.get('shuffle')
    if (existing) {
      setShuffledSeed(Number(existing))
      return
    }
    const seed = Date.now()
    setShuffledSeed(seed)
    if (updateParam) updateParam('shuffle', String(seed))
  }, [currentSort, searchParams, updateParam])

  // If user switches away from shuffle, clear the seed and remove shuffle param from URL.
  useEffect(() => {
    if (currentSort === 'shuffle') return
    if (shuffledSeed != null) setShuffledSeed(null)
    if (searchParams?.get('shuffle') && updateParam) {
      updateParam('shuffle', undefined)
    }
  }, [currentSort, searchParams, updateParam, shuffledSeed])

  const displayCards = useMemo(() => {
    const list = [...cards]
    const shuffleRequested = currentSort === 'shuffle'
    if (!shuffleRequested) return list
    const seed = shuffledSeed ?? Number(searchParams?.get('shuffle') ?? Date.now())
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(((seed + i) * 9301) % (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }, [cards, currentSort, searchParams, shuffledSeed])
  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div className={styles.leftColumn}>
          <h2 className={styles.title}>Catalogue</h2>
          <div className={styles.statsRow} />
          <p className={styles.subtext}>
            {isLoading ? 'Loading games...' : error ? 'Failed to load catalogue.' : `Showing ${gamesState.totalCount.toLocaleString()} results matching your filters`}
          </p>

          <div className={styles.chipsRow}>
            {['q', 'genres', 'categories', 'tags', 'excludeTags', 'minPrice', 'maxPrice'].map((key) => {
              const value = searchParams?.get(key)
              if (!value) return null
              return (
                <button key={key} type="button" className={styles.chipButton} onClick={() => updateParam && updateParam(key, undefined)}>
                  <strong className={styles.chipKey}>{key}</strong>: {value}
                </button>
              )
            })}
            {['windows', 'mac', 'linux', 'discountOnly'].map((b) => {
              if (searchParams?.get(b) === 'true') {
                return (
                  <button key={b} type="button" className={styles.chipButton} onClick={() => updateParam && updateParam(b, undefined)}>
                    {b}
                  </button>
                )
              }
              return null
            })}
          </div>
        </div>

        <label className={styles.selectLabel}>
          <span className={styles.sortLabel}>Sort</span>
          <select value={currentSort} onChange={(event) => onSortChange(event.target.value)} className={styles.catalogueSelect} aria-label="Sort catalogue">
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button type="button" className={styles.pulseButton} onClick={onModeToggle}>
          {isInfiniteMode ? 'One page at a time' : 'Infinite scroll'}
        </button>
      </div>

      {isLoading && !isLoadingMoreInInfiniteMode ? (
        <CatalogueSkeletonGrid itemCount={DEFAULT_PAGE_SIZE} />
      ) : error ? (
        <div className={styles.panelBox}>{error}</div>
      ) : hasNoResults ? (
        <div className={styles.panelBox}>No games matched your filters.</div>
      ) : (
        <div className={styles.catalogueGrid}>
          {displayCards.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}

      {isInfiniteMode ? (
        <div className={styles.statsRow}>
          <p className={styles.statsText}>Loaded {cards.length} of {gamesState.totalCount.toLocaleString()} games</p>
          {isLoadingMoreInInfiniteMode ? <p className={styles.loadingMoreText}>Loading more games...</p> : null}
          {currentPage < gamesState.totalPages ? (
            <div ref={setSentinelNode} className={styles.sentinel} aria-hidden="true" />
          ) : (
            <p className={styles.endMessage}>You reached the end of this result set.</p>
          )}
        </div>
      ) : (
        <Pagination page={currentPage} totalPages={gamesState.totalPages} disabled={isLoading || !!error} onPrevious={onPrevious} onNext={onNext} />
      )}

    </div>
  )
}