'use client'

import { paginationButtonStyle } from '../styles'
import pageStyles from '../styles.module.css'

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
    <div className={pageStyles.paginationWrap}>
      <button type="button" onClick={onPrevious} disabled={disabled || page <= 1} style={paginationButtonStyle}>
        Previous
      </button>
      <span className={pageStyles.pageInfo}>
        Page {Math.min(page, totalPages)} of {totalPages}
      </span>
      <button type="button" onClick={onNext} disabled={disabled || page >= totalPages} style={paginationButtonStyle}>
        Next
      </button>
    </div>
  )
}