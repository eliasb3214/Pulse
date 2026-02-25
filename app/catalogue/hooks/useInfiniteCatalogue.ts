'use client'

import { useEffect, useRef, useState } from 'react'

import type { CatalogueGame } from '../types'

type UseInfiniteCatalogueArgs = {
  isInfiniteMode: boolean
  currentPage: number
  totalPages: number
  games: CatalogueGame[]
  isLoading: boolean
  error: string | null
  goToPage: (page: number) => void
}

/**
 * Handles infinite scroll state by accumulating games and observing a sentinel element.
 */
export function useInfiniteCatalogue({
  isInfiniteMode,
  currentPage,
  totalPages,
  games,
  isLoading,
  error,
  goToPage,
}: UseInfiniteCatalogueArgs) {
  const [visibleGames, setVisibleGames] = useState<CatalogueGame[]>([])
  const [sentinelNode, setSentinelNode] = useState<HTMLDivElement | null>(null)
  const isFetchingNextPageRef = useRef(false)

  useEffect(() => {
    if (!isInfiniteMode) {
      setVisibleGames(games)
      return
    }

    if (currentPage <= 1) {
      setVisibleGames(games)
      return
    }

    setVisibleGames((previous) => {
      const existingIds = new Set(previous.map((game) => game.id))
      const additions = games.filter((game) => !existingIds.has(game.id))
      return [...previous, ...additions]
    })
  }, [currentPage, games, isInfiniteMode])

  useEffect(() => {
    if (!isInfiniteMode || !sentinelNode || isLoading || error) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0]
        if (!firstEntry?.isIntersecting) {
          return
        }
        if (isFetchingNextPageRef.current || currentPage >= totalPages) {
          return
        }

        isFetchingNextPageRef.current = true
        goToPage(currentPage + 1)
      },
      { rootMargin: '200px 0px' }
    )

    observer.observe(sentinelNode)

    return () => {
      observer.disconnect()
    }
  }, [currentPage, error, goToPage, isInfiniteMode, isLoading, sentinelNode, totalPages])

  useEffect(() => {
    if (!isLoading) {
      isFetchingNextPageRef.current = false
    }
  }, [isLoading])

  return {
    visibleGames,
    sentinelNode,
    setSentinelNode,
  }
}