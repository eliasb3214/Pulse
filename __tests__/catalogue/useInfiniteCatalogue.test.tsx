// @vitest-environment happy-dom
/**
 * Tests for useInfiniteCatalogue hook.
 * 
 * This hook implements infinite-scroll behavior by accumulating games across pages
 * as the user scrolls. It uses an IntersectionObserver to detect when a sentinel node
 * enters the viewport, then requests the next page.
 * Tests validate mode switching, game accumulation/deduplication, and observer triggers.
 */
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

import { useInfiniteCatalogue } from '@/app/catalogue/hooks/useInfiniteCatalogue'

const gamesPageOne = [
  {
    id: 1,
    appId: 10,
    name: 'A',
    website: null,
    releaseDate: null,
    price: 10,
    discount: 0,
    developers: null,
    publishers: null,
    windows: true,
    mac: false,
    linux: false,
  },
]

const gamesPageTwo = [
  {
    id: 1,
    appId: 10,
    name: 'A',
    website: null,
    releaseDate: null,
    price: 10,
    discount: 0,
    developers: null,
    publishers: null,
    windows: true,
    mac: false,
    linux: false,
  },
  {
    id: 2,
    appId: 11,
    name: 'B',
    website: null,
    releaseDate: null,
    price: 20,
    discount: 5,
    developers: null,
    publishers: null,
    windows: true,
    mac: true,
    linux: false,
  },
]

describe('useInfiniteCatalogue', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  /**
   * Validates that when infinite mode is disabled (pagination mode),
   * visibleGames reflects the current page's games without accumulation.
   * This ensures pagination and infinite-scroll modes don't cross-contaminate state.
   * Expects: visibleGames = gamesPageTwo (current page only).
   */
  it('uses current page games directly when infinite mode is disabled', () => {
    const goToPage = vi.fn()
    const { result } = renderHook(() =>
      useInfiniteCatalogue({
        isInfiniteMode: false,
        currentPage: 2,
        totalPages: 3,
        games: gamesPageTwo,
        isLoading: false,
        error: null,
        goToPage,
  /**
   * Validates that in infinite mode, games are accumulated from multiple pages
   * while deduplicating by ID (if the same game appears in multiple fetches).
   * This is critical for the infinite-scroll UX: previous pages must stay visible
   * while new games are appended.
   * Expects: visibleGames contains [game 1 from page 1, game 1 + game 2 from page 2] = 2 unique games.
   */
      })
    )

    expect(result.current.visibleGames).toEqual(gamesPageTwo)
  })

  it('appends unique games across pages in infinite mode', () => {
    const goToPage = vi.fn()
    const { result, rerender } = renderHook(
      ({ page, games }) =>
        useInfiniteCatalogue({
          isInfiniteMode: true,
          currentPage: page,
          totalPages: 3,
          games,
          isLoading: false,
          error: null,
          goToPage,
        }),
      {
        initialProps: {
          page: 1,
          games: gamesPageOne,
        },
      }
    )

    expect(result.current.visibleGames).toEqual(gamesPageOne)
/**
   * Validates that when the sentinel node (bottom-of-page marker) intersects
   * the viewport and conditions are met, goToPage is called to load the next page.
   * The observer respects these conditions:
   *   - Not already loading (isFetchingNextPageRef prevents duplicate requests)
   *   - Current page < total pages (stops at end)
   *   - isLoading and error are false (don't load if fetch in progress or failed)
   * Expects: goToPage called with page 2 when sentinel enters viewport.
   */
  
    rerender({ page: 2, games: gamesPageTwo })

    expect(result.current.visibleGames).toHaveLength(2)
    expect(result.current.visibleGames.map((game) => game.id)).toEqual([1, 2])
  })

  it('calls goToPage when sentinel intersects and next page exists', () => {
    const goToPage = vi.fn()
    let observerCallback: IntersectionObserverCallback | null = null

    class IntersectionObserverMock {
      constructor(callback: IntersectionObserverCallback) {
        observerCallback = callback
      }

      observe() {}

      disconnect() {}
    }

    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock)

    const { result } = renderHook(() =>
      useInfiniteCatalogue({
        isInfiniteMode: true,
        currentPage: 1,
        totalPages: 2,
        games: gamesPageOne,
        isLoading: false,
        error: null,
        goToPage,
      })
    )

    act(() => {
      result.current.setSentinelNode(document.createElement('div'))
    })

    act(() => {
      observerCallback?.([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver)
    })

    expect(goToPage).toHaveBeenCalledWith(2)
  })
})
