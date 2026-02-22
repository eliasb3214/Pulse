// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { CatalogueResultsPanel } from '@/app/catalogue/components/CatalogueResultsPanel'

const baseGame = {
  id: 1,
  appId: 10,
  name: 'Sample',
  website: null,
  releaseDate: null,
  price: 19.99,
  discount: 0,
  developers: 'Studio',
  publishers: 'Publisher',
  windows: true,
  mac: false,
  linux: false,
}

const baseProps = {
  isLoading: false,
  error: null,
  gamesState: {
    page: 1,
    limit: 24,
    totalCount: 1,
    totalPages: 2,
    games: [baseGame],
  },
  cards: [baseGame],
  hasNoResults: false,
  currentSort: 'price_asc',
  isInfiniteMode: false,
  currentPage: 1,
  onSortChange: vi.fn(),
  onModeToggle: vi.fn(),
  onPrevious: vi.fn(),
  onNext: vi.fn(),
  setSentinelNode: vi.fn(),
}

describe('CatalogueResultsPanel', () => {
  it('renders loading state text', () => {
    render(<CatalogueResultsPanel {...baseProps} isLoading />)

    expect(screen.getByText('Loading games...')).toBeTruthy()
  })

  it('renders error state', () => {
    render(<CatalogueResultsPanel {...baseProps} error="Failed to load games" />)

    expect(screen.getByText('Failed to load games')).toBeTruthy()
  })

  it('renders no results state', () => {
    render(<CatalogueResultsPanel {...baseProps} cards={[]} hasNoResults gamesState={{ ...baseProps.gamesState, totalCount: 0 }} />)

    expect(screen.getByText('No games matched your filters.')).toBeTruthy()
  })

  it('calls callbacks for sort/mode/pagination controls', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    const onModeToggle = vi.fn()
    const onNext = vi.fn()

    render(
      <CatalogueResultsPanel
        {...baseProps}
        onSortChange={onSortChange}
        onModeToggle={onModeToggle}
        onNext={onNext}
      />
    )

    await user.selectOptions(screen.getByLabelText('Sort catalogue'), 'name_desc')
    await user.click(screen.getByRole('button', { name: 'Use infinite scroll' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(onSortChange).toHaveBeenCalledWith('name_desc')
    expect(onModeToggle).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('shows end-of-results message in infinite mode on last page', () => {
    render(<CatalogueResultsPanel {...baseProps} isInfiniteMode currentPage={2} gamesState={{ ...baseProps.gamesState, page: 2 }} />)

    expect(screen.getByText('You reached the end of this result set.')).toBeTruthy()
  })
})
