// @vitest-environment happy-dom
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

  it('applies default values to request query when params are missing', () => {
    const { result } = renderHook(() => useCatalogueParams())
    const query = new URLSearchParams(result.current.requestQuery)

    expect(result.current.currentPage).toBe(1)
    expect(result.current.currentSort).toBe('price_asc')
    expect(result.current.isInfiniteMode).toBe(true)
    expect(query.get('page')).toBe('1')
    expect(query.get('limit')).toBe('24')
    expect(query.get('sort')).toBe('price_asc')
  })

  it('updateParam sets value and resets page to 1', () => {
    searchParamsValue = new URLSearchParams('page=4&sort=name_asc')
    const { result } = renderHook(() => useCatalogueParams())

    act(() => {
      result.current.updateParam('genres', 'Indie')
    })

    expect(replaceMock).toHaveBeenCalledTimes(1)
    const [url, options] = replaceMock.mock.calls[0]
    expect(url).toContain('/catalogue?')
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.get('genres')).toBe('Indie')
    expect(query.get('page')).toBe('1')
    expect(options).toEqual({ scroll: false })
  })

  it('updateBooleanParam removes key when disabled', () => {
    searchParamsValue = new URLSearchParams('windows=true&page=3')
    const { result } = renderHook(() => useCatalogueParams())

    act(() => {
      result.current.updateBooleanParam('windows', false)
    })

    const [url] = replaceMock.mock.calls[0]
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.has('windows')).toBe(false)
    expect(query.get('page')).toBe('1')
  })

  it('goToPage clamps page to minimum of 1', () => {
    searchParamsValue = new URLSearchParams('sort=discount_desc&page=5')
    const { result } = renderHook(() => useCatalogueParams())

    act(() => {
      result.current.goToPage(0)
    })

    const [url] = replaceMock.mock.calls[0]
    const query = new URLSearchParams((url as string).split('?')[1])
    expect(query.get('page')).toBe('1')
    expect(query.get('sort')).toBe('discount_desc')
  })
})
