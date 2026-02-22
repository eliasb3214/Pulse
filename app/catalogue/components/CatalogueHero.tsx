'use client'

type CatalogueHeroProps = {
  searchInput: string
  onSearchChange: (value: string) => void
}

/**
 * Hero section with the primary catalogue search input.
 */
export function CatalogueHero({ searchInput, onSearchChange }: CatalogueHeroProps) {
  return (
    <section
      style={{
        display: 'grid',
        gap: 20,
        padding: '56px 32px 40px',
        maxWidth: 1200,
        margin: '0 auto',
      }}
    >
      <p style={{ letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.7, margin: 0 }}>
        Steam-like discovery, reimagined
      </p>
      <h1 style={{ fontSize: 44, margin: 0, lineHeight: 1.1 }}>Pulse helps you discover the next game you love.</h1>
      <p style={{ fontSize: 18, maxWidth: 760, opacity: 0.85, margin: 0 }}>
        Explore a massive catalogue, take quick quizzes, and get personalized recommendations tailored to your play
        style.
      </p>

      <div className="hero-search-wrap">
        <input
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title or game description..."
          aria-label="Search games"
          className="hero-search-input"
        />
      </div>

      <style jsx>{`
        .hero-search-wrap {
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 12px;
          align-items: center;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          padding: 12px;
        }

        .hero-search-input {
          width: 100%;
          height: 46px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(10, 8, 21, 0.6);
          color: #f5f2ff;
          padding: 0 14px;
          font-size: 15px;
          outline: none;
        }

        .hero-search-input::placeholder {
          color: rgba(245, 242, 255, 0.55);
        }

        @media (max-width: 1020px) {
          .hero-search-wrap {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  )
}