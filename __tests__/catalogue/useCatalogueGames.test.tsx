// @vitest-environment happy-dom
/**
 * Tests for useCatalogueGames hook.
 * 
 * This hook fetches paginated games from /api/games based on a query string.
 * It manages loading/error state and handles resource cleanup on unmount.
 * Tests validate successful fetch, error handling, and abort signal lifecycle.
 */
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'

import { useCatalogueGames } from '@/app/catalogue/hooks/useCatalogueGames'

const responsePayload = {
  page: 1,
  limit: 24,
  totalCount: 1,
  totalPages: 1,
  games: [
    {
      id: 1,
      appId: 10,
      name: 'Sample Game',
      website: null,
      releaseDate: null,
      price: 19.99,
      discount: 0,
      developers: 'Studio',
      publishers: 'Publisher',
      windows: true,
      mac: false,
      linux: false,
    },
  ],
}

describe('useCatalogueGames', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  /**
   * Validates that the hook successfully fetches games from the API and
   * populates gamesState, clears error, and transitions isLoading to false.
   * Expects: fetch called with correct query string, response unpacked, isLoading false.
   */
  it('loads games successfully', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => responsePayload,
    } as Response)

    const { result } = renderHook(() => useCatalogueGames('page=1&limit=24'))

    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(fetchMock).toHaveBeenCalledWith('/api/games?page=1&limit=24', expect.any(Object))
  /**
   * Validates that the hook sets error state when the API response is not ok.
   * This ensures user-visible error messages are triggered on failed requests.
   * Expects: error message set to "Failed to load games", isLoading false.
   */
    expect(result.current.error).toBeNull()
    expect(result.current.gamesState.totalCount).toBe(1)
    expect(result.current.gamesState.games[0]?.name).toBe('Sample Game')
  })

  it('sets error when response is not ok', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: false } as Response)

    const { result } = renderHook(() => useCatalogueGames('page=2'))

  /**
   * Validates that the hook properly aborts in-flight fetch requests when
   * the component unmounts (e.g., user navigates away).
   * This prevents "cannot update state on unmounted component" warnings and
   * avoids wasted network resources.
   * Expects: abort signal attached to fetch, signal marked as aborted on unmount.
   */
    await waitFor(() => expect(result.current.isLoading).toBe(false))

    expect(result.current.error).toBe('Failed to load games')
  })

  it('aborts in-flight fetch on unmount', async () => {
    let capturedSignal: AbortSignal | undefined
    vi.spyOn(global, 'fetch').mockImplementation((_, init) => {
      capturedSignal = init?.signal as AbortSignal
      return new Promise(() => {}) as Promise<Response>
    })

    const { unmount } = renderHook(() => useCatalogueGames('page=1'))

    expect(capturedSignal).toBeDefined()
    expect(capturedSignal?.aborted).toBe(false)

    unmount()

    expect(capturedSignal?.aborted).toBe(true)
  })
})
