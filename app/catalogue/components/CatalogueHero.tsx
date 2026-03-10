import styles from './CatalogueHero.module.css'

type CatalogueHeroProps = {
  searchInput: string
  onSearchChange: (value: string) => void
}

/**
 * Hero section with the primary catalogue search input.
 */
export function CatalogueHero({ searchInput, onSearchChange }: CatalogueHeroProps) {
  return (
    <section className={styles.heroSection}>
      <p className={styles.kicker}>Steam-like discovery, reimagined</p>
      <h1 className={styles.heading}>Pulse helps you discover the next game you love.</h1>
      <p className={styles.lead}>
        Explore a massive catalogue, take quick quizzes, and get personalized recommendations tailored to your play
        style.
      </p>

      <div className={styles.heroSearchWrap}>
        <input
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title or game description..."
          aria-label="Search games"
          className={styles.heroSearchInput}
        />
      </div>
    </section>
  )
}