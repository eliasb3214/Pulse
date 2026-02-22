// @vitest-environment happy-dom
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
