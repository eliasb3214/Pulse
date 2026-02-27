'use client'

import { useEffect, useState } from 'react'

import { DEFAULT_PAGE_SIZE } from '../constants'
import type { GamesResponse } from '../types'

/**
 * Fetches catalogue games from the API and exposes loading/error state.
 */
export function useCatalogueGames(requestQuery: string) {
  const [gamesState, setGamesState] = useState<GamesResponse>({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    totalCount: 0,
    totalPages: 1,
    games: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchGames = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/games?${requestQuery}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Failed to load games')
        }

        const payload = (await response.json()) as GamesResponse
        setGamesState(payload)
      } catch (fetchError) {
        if (controller.signal.aborted) {
          return
        }
        const message = fetchError instanceof Error ? fetchError.message : 'Failed to load games'
        setError(message)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchGames()

    return () => controller.abort()
  }, [requestQuery])

  return {
    gamesState,
    isLoading,
    error,
  }
}