'use client'

import catalogueStyles from './CatalogueResultsPanel.module.css'
import sharedStyles from '../styles.module.css'

type CatalogueSkeletonGridProps = {
  itemCount: number
}

/**
 * Placeholder grid for catalogue loading states.
 */
export function CatalogueSkeletonGrid({ itemCount }: CatalogueSkeletonGridProps) {
  return (
    <div className={catalogueStyles.catalogueGrid} aria-hidden="true">
      {Array.from({ length: itemCount }).map((_, index) => (
        <div key={index} className={sharedStyles['skeleton-item']} />
      ))}
    </div>
  )
}