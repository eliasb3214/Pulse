// @vitest-environment happy-dom
/**
 * Tests for CatalogueResultsPanel component.
 * 
 * This component orchestrates the main catalogue display, showing:
 *   - The results header (title, result count, sort dropdown)
 *   - Loading skeleton grid or error/no-results messages
 *   - Game cards grid or empty state
 *   - Pagination controls (pagination mode) or infinite-scroll sentinel + end message
 * Tests validate state-based render branches and control callbacks.
 */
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
  /**
   * Validates that the loading state is correctly displayed when isLoading=true.
   * Expects: "Loading games..." text rendered, skeleton grid shown.
   */
  it('renders loading state text', () => {
    render(<CatalogueResultsPanel {...baseProps} isLoading />)
/**
   * Validates that an error message is displayed when error is not null.
   * Expects: Error text "Failed to load games" shown in error box.
   */
  
    expect(screen.getByText('Loading games...')).toBeTruthy()
  })

  it('renders error state', () => {
    render(<CatalogueResultsPanel {...baseProps} error="Failed to load games" />)
/**
   * Validates that when hasNoResults=true and cards array is empty,
   * a user-friendly "no games matched" message is displayed.
   * Expects: "No games matched your filters." text rendered.
   */
  
  /**
   * Validates that user interactions trigger the expected callbacks:
   *   - Changing the Sort dropdown calls onSortChange with the selected value
   *   - Clicking the mode toggle button calls onModeToggle
   *   - Clicking the Next pagination button calls onNext
   * Expects: All three callbacks invoked with correct arguments.
   */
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
  /**
   * Validates that in infinite-scroll mode, when on the last page,
   * a "You reached the end of this result set." message is displayed instead
   * of the sentinel element.
   * This signals to the user that there are no more results to load.
   * Expects: End message rendered when isInfiniteMode=true and currentPage=totalPages.
   */
      />
    )

    await user.selectOptions(screen.getByLabelText('Sort catalogue'), 'name_desc')
    await user.click(screen.getByRole('button', { name: 'Infinite scroll' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(onSortChange).toHaveBeenCalledWith('name_desc')
    expect(onModeToggle).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('shows end-of-results message in infinite mode on last page', () => {
    render(<CatalogueResultsPanel {...baseProps} isInfiniteMode currentPage={2} gamesState={{ ...baseProps.gamesState, page: 2 }} />)

    expect(screen.getByText('You reached the end of this result set.')).toBeTruthy()
  })

  it('keeps cards visible while loading next page in infinite mode', () => {
    render(
      <CatalogueResultsPanel
        {...baseProps}
        isInfiniteMode
        isLoading
        currentPage={2}
        gamesState={{ ...baseProps.gamesState, page: 2 }}
      />
    )

    expect(screen.getByText('Sample')).toBeTruthy()
    expect(screen.getByText('Loading more games...')).toBeTruthy()
  })
})
