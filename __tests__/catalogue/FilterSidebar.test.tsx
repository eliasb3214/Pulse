// @vitest-environment happy-dom
/**
 * Tests for FilterSidebar component.
 * 
 * This component provides text inputs and checkboxes for filtering games
 * (genres, categories, tags, price range, platform flags, discount-only).
 * Tests validate that user interactions trigger the expected callbacks.
 */
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { FilterSidebar } from '@/app/catalogue/components/FilterSidebar'

const defaultValues = {
  genres: '',
  categories: '',
  tags: '',
  minPrice: '',
  maxPrice: '',
  windows: false,
  mac: false,
  linux: false,
  discountOnly: false,
}

describe('FilterSidebar', () => {
  /**
   * Validates that typing into a text filter input (Genres) calls onTextChange
   * with the correct key ('genres') and the user's input value.
   * Expects: onTextChange called with ('genres', 'Indie').
   */
  it('calls onTextChange for text filters', async () => {
    const onTextChange = vi.fn()
    const onBooleanChange = vi.fn()

    render(<FilterSidebar values={defaultValues} onTextChange={onTextChange} onBooleanChange={onBooleanChange} />)

    fireEvent.change(screen.getByPlaceholderText('Single-Player, Multi-Player'), {
      target: { value: 'Indie' },
    })

    expect(onTextChange).toHaveBeenLastCalledWith('genres', 'Indie')
  })

  it('calls onBooleanChange for checkboxes', async () => {
    const user = userEvent.setup()
    const onTextChange = vi.fn()
    const onBooleanChange = vi.fn()

    render(<FilterSidebar values={defaultValues} onTextChange={onTextChange} onBooleanChange={onBooleanChange} />)

    await user.click(screen.getByLabelText('Windows'))

    expect(onBooleanChange).toHaveBeenCalledWith('windows', true)
  })

  it('rejects non-numeric input for price fields', () => {
    const onTextChange = vi.fn()
    const onBooleanChange = vi.fn()

    render(<FilterSidebar values={defaultValues} onTextChange={onTextChange} onBooleanChange={onBooleanChange} />)

    fireEvent.change(screen.getByPlaceholderText('0'), {
      target: { value: '12a' },
    })

    expect(onTextChange).not.toHaveBeenCalledWith('minPrice', '12a')

    fireEvent.change(screen.getByPlaceholderText('60'), {
      target: { value: '9x.99' },
    })

    expect(onTextChange).not.toHaveBeenCalledWith('maxPrice', '9x.99')
  })
})
