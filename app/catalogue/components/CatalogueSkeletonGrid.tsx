'use client'

type CatalogueSkeletonGridProps = {
  itemCount: number
}

/**
 * Placeholder grid for catalogue loading states.
 */
export function CatalogueSkeletonGrid({ itemCount }: CatalogueSkeletonGridProps) {
  return (
    <div className="catalogue-grid" aria-hidden="true">
      {Array.from({ length: itemCount }).map((_, index) => (
        <div
          key={index}
          style={{
            borderRadius: 12,
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(255, 255, 255, 0.04)',
            minHeight: 206,
            animation: 'pulse 1.2s ease-in-out infinite',
          }}
        />
      ))}
      <style jsx>{`
        @keyframes pulse {
          0% {
            opacity: 0.6;
          }
          50% {
            opacity: 1;
          }
          100% {
            opacity: 0.6;
          }
        }
      `}</style>
    </div>
  )
}