'use client'

import { DEFAULT_PAGE_SIZE, SORT_OPTIONS } from '../constants'
import { modeToggleButtonStyle } from '../styles'
import type { CatalogueGame, GamesResponse } from '../types'
import { useMemo, useState, useEffect } from 'react'
import { CatalogueSkeletonGrid } from './CatalogueSkeletonGrid'
import { GameCard } from './GameCard'
import { Pagination } from './Pagination'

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
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'grid', gap: 4 }}>
              <h2 style={{ margin: 0, fontSize: 28 }}>Catalogue</h2>
              <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }} />
              <p style={{ margin: 0, opacity: 0.75, fontSize: 14 }}>
                {isLoading
                  ? 'Loading games...'
                  : error
                    ? 'Failed to load catalogue.'
                    : `Showing ${gamesState.totalCount.toLocaleString()} results matching your filters`}
              </p>

              {/* Active filter chips */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['q', 'genres', 'categories', 'tags', 'excludeTags', 'minPrice', 'maxPrice'].map((key) => {
                  const value = searchParams?.get(key)
                  if (!value) return null
                  return (
                    <button
                      key={key}
                      type="button"
                      className="pulse-button"
                      onClick={() => updateParam && updateParam(key, undefined)}
                      style={{ padding: '6px 8px', borderRadius: 999, fontSize: 13 }}
                    >
                      <strong style={{ marginRight: 6 }}>{key}</strong>: {value}
                    </button>
                  )
                })}
                {['windows', 'mac', 'linux', 'discountOnly'].map((b) => {
                  if (searchParams?.get(b) === 'true') {
                    return (
                      <button key={b} type="button" className="pulse-button" onClick={() => updateParam && updateParam(b, undefined)} style={{ padding: '6px 8px', borderRadius: 999, fontSize: 13 }}>
                        {b}
                      </button>
                    )
                  }
                  return null
                })}
              </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ opacity: 0.8 }}>Sort</span>
          <select value={currentSort} onChange={(event) => onSortChange(event.target.value)} className="catalogue-select" aria-label="Sort catalogue">
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <button type="button" className="pulse-button" style={modeToggleButtonStyle} onClick={onModeToggle}>
          {isInfiniteMode ? 'One page at a time' : 'Infinite scroll'}
        </button>
      </div>

      {isLoading ? (
        <CatalogueSkeletonGrid itemCount={DEFAULT_PAGE_SIZE} />
      ) : error ? (
        <div className="panel-box">{error}</div>
      ) : hasNoResults ? (
        <div className="panel-box">No games matched your filters.</div>
      ) : (
          <div className="catalogue-grid">
          {displayCards.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
          </div>
      )}

      {isInfiniteMode ? (
        <div style={{ display: 'grid', gap: 10 }}>
          <p style={{ margin: 0, textAlign: 'center', opacity: 0.8, fontSize: 13 }}>
            Loaded {cards.length} of {gamesState.totalCount.toLocaleString()} games
          </p>
          {currentPage < gamesState.totalPages ? (
            <div
              ref={setSentinelNode}
              style={{ height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.14)' }}
              aria-hidden="true"
            />
          ) : (
            <p style={{ margin: 0, textAlign: 'center', opacity: 0.7, fontSize: 13 }}>
              You reached the end of this result set.
            </p>
          )}
        </div>
      ) : (
        <Pagination
          page={currentPage}
          totalPages={gamesState.totalPages}
          disabled={isLoading || !!error}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      )}

      <style jsx>{`
        .catalogue-select {
          background: rgba(26, 16, 43, 0.95);
          color: #f5f2ff;
          border: 1px solid rgba(255, 255, 255, 0.24);
          border-radius: 10px;
          padding: 10px 12px;
          min-width: 190px;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
        }

        .catalogue-select:hover {
          background: rgba(34, 21, 55, 0.98);
          border-color: rgba(255, 255, 255, 0.34);
        }

        .catalogue-select:focus {
          border-color: rgba(141, 84, 255, 0.92);
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.26);
          background: rgba(34, 21, 55, 0.98);
        }

        .catalogue-select option {
          background: #26173f;
          color: #f5f2ff;
        }

        .catalogue-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 16px;
        }

        .pulse-button {
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease,
            background 0.2s ease, color 0.2s ease;
          transform: translateY(0);
        }

        .pulse-button:hover {
          transform: translateY(-2px) scale(1.01);
        }

        .panel-box {
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.05);
          padding: 16px;
          color: rgba(245, 242, 255, 0.88);
        }
      `}</style>
    </div>
  )
}