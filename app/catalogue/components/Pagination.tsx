'use client'

import { paginationButtonStyle } from '../styles'

type PaginationProps = {
  page: number
  totalPages: number
  disabled: boolean
  onPrevious: () => void
  onNext: () => void
}

/**
 * Pagination controls with previous/next actions and page indicator.
 */
export function Pagination({ page, totalPages, disabled, onPrevious, onNext }: PaginationProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 10, alignItems: 'center', paddingTop: 6 }}>
      <button type="button" onClick={onPrevious} disabled={disabled || page <= 1} style={paginationButtonStyle}>
        Previous
      </button>
      <span style={{ fontSize: 14, opacity: 0.8 }}>
        Page {Math.min(page, totalPages)} of {totalPages}
      </span>
      <button type="button" onClick={onNext} disabled={disabled || page >= totalPages} style={paginationButtonStyle}>
        Next
      </button>
    </div>
  )
}