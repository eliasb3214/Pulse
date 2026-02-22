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
  /**
   * Validates that clicking a checkbox (Windows) calls onBooleanChange
   * with the correct key ('windows') and the new checked state (true).
   * Expects: onBooleanChange called with ('windows', true).
   */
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
})
