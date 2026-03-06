// @vitest-environment happy-dom
/**
 * Tests for useCatalogueParams hook.
 * 
 * This hook manages URL search parameters for the catalogue (pagination, sorting, filters).
 * It provides state derived from URL query strings and update functions that sync back to the URL.
 * Tests validate parameter defaults, parsing, URL updates, and navigation methods.
 */
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

const replaceMock = vi.fn()
let searchParamsValue = new URLSearchParams()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => searchParamsValue,
}))

import { useCatalogueParams } from '@/app/catalogue/hooks/useCatalogueParams'

describe('useCatalogueParams', () => {
  beforeEach(() => {
    replaceMock.mockReset()
    searchParamsValue = new URLSearchParams()
  })

  /**
   * Validates that the hook applies sensible default values to the request query string
   * when parameters are missing from the URL.
   * Expects: page=1, limit=24 (DEFAULT_PAGE_SIZE), sort=relevance
   */
  it('applies default values to request query when params are missing', () => {
    const { result } = renderHook(() => useCatalogueParams())
    const query = new URLSearchParams(result.current.requestQuery)

    expect(result.current.currentPage).toBe(1)
    expect(result.current.currentSort).toBe('relevance')
    expect(result.current.isInfiniteMode).toBe(true)
    expect(query.get('page')).toBe('1')
    expect(query.get('limit')).toBe('24')
    expect(query.get('sort')).toBe('relevance')
  })

  /**
   * Validates that updateParam sets a parameter value and resets page to 1.
   * This is critical for maintaining correctness: when filters change, pagination
   * must reset to avoid off-by-one errors (e.g., page 4 of old results doesn't exist in filtered results).
   * Expects: genres=Indie, page reset to 1, router.replace called with scroll disabled.
   */
  it('updateParam sets value and resets page to 1', () => {
    searchParamsValue = new URLSearchParams('mode=pagination&page=4&sort=name_asc')
    const { result } = renderHook(() => useCatalogueParams())

    act(() => {
      result.current.updateParam('genres', 'Indie')
    })

    expect(replaceMock).toHaveBeenCalledTimes(1)
    const [url, options] = replaceMock.mock.calls[0]
    expect(url).toContain('/catalogue?')
  /**
   * Validates that updateBooleanParam removes the key entirely when disabled (false).
   * This relies on the underlying updateParam behavior: setting to undefined deletes the key.
   * Expects: windows param removed from URL, page reset to 1 as a side effect.
   */
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.get('genres')).toBe('Indie')
    expect(query.get('page')).toBe('1')
    expect(options).toEqual({ scroll: false })
  })

  it('updateBooleanParam removes key when disabled', () => {
    searchParamsValue = new URLSearchParams('mode=pagination&windows=true&page=3')
    const { result } = renderHook(() => useCatalogueParams())

    act(() => {
      result.current.updateBooleanParam('windows', false)
    })

    const [url] = replaceMock.mock.calls[0]
  /**
   * Validates that goToPage clamps the page number to a minimum of 1.
   * This prevents invalid state (page 0 or negative) and ensures pagination controls
   * stay consistent even when given out-of-bounds values.
   * Expects: page clamped from 0 to 1, other params preserved (e.g., sort=discount_desc).
   */
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.has('windows')).toBe(false)
    expect(query.get('page')).toBe('1')
  })

  it('goToPage clamps page to minimum of 1', () => {
    searchParamsValue = new URLSearchParams('mode=pagination&sort=discount_desc&page=5')
    const { result } = renderHook(() => useCatalogueParams())

    act(() => {
      result.current.goToPage(0)
    })

    const [url] = replaceMock.mock.calls[0]
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.get('page')).toBe('1')
    expect(query.get('sort')).toBe('discount_desc')
  })

  it('normalizes explicit infinite mode deep links back to page 1 on first load', () => {
    searchParamsValue = new URLSearchParams('mode=infinite&page=5&sort=relevance')

    renderHook(() => useCatalogueParams())

    expect(replaceMock).toHaveBeenCalledTimes(1)
    const [url, options] = replaceMock.mock.calls[0]
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.get('mode')).toBe('infinite')
    expect(query.get('page')).toBe('1')
    expect(query.get('sort')).toBe('relevance')
    expect(options).toEqual({ scroll: false })
  })

  it('normalizes implicit infinite mode deep links back to page 1 on first load', () => {
    searchParamsValue = new URLSearchParams('page=5&sort=relevance')

    renderHook(() => useCatalogueParams())

    expect(replaceMock).toHaveBeenCalledTimes(1)
    const [url, options] = replaceMock.mock.calls[0]
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.get('mode')).toBeNull()
    expect(query.get('page')).toBe('1')
    expect(query.get('sort')).toBe('relevance')
    expect(options).toEqual({ scroll: false })
  })

  it('does not normalize deep links in pagination mode', () => {
    searchParamsValue = new URLSearchParams('mode=pagination&page=5&sort=relevance')

    const { result } = renderHook(() => useCatalogueParams())

    expect(result.current.isInfiniteMode).toBe(false)
    expect(result.current.currentPage).toBe(5)
    expect(replaceMock).not.toHaveBeenCalled()
  })
})
