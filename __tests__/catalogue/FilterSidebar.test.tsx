// @vitest-environment happy-dom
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
})
