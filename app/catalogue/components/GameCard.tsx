'use client'

import Image from 'next/image'
import Link from 'next/link'

import type { CatalogueGame } from '../types'
import styles from './GameCard.module.css'

type GameCardProps = {
  game: CatalogueGame
}

/**
 * Renders a single game card with image fallback and pricing details.
 */
export function GameCard({ game }: GameCardProps) {
  const isFree = game.price <= 0

  return (
    <article title={game.aboutTheGame ?? ''} className={styles.card}>
      {game.website ? (
        <div className={styles.mediaWrap}>
          <Image
            src={game.website}
            alt={game.name}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            style={{ objectFit: 'cover' }}
          />
        </div>
      ) : (
        <div aria-hidden="true" className={styles.placeholder}>{game.name.slice(0, 2).toUpperCase()}</div>
      )}

      <div className={styles.content}>
        <h4 className={styles.title}>
          <Link href={`/catalogue/${game.id}`} className={styles.linkReset}>{game.name}</Link>
        </h4>
        <p className={styles.meta}>{game.developers || game.publishers || 'Unknown studio'}</p>
        <div className={styles.statsRow}>
          <span className={styles.score}>★ {game.userScore ?? 0}</span>
          <span className={styles.reviews}>({(game.positive ?? 0) + (game.negative ?? 0)} reviews)</span>
        </div>
        <div className={styles.priceRow}>
          <span className={styles.price}>{isFree ? 'Free' : `$${game.price.toFixed(2)}`}</span>
          {!isFree && game.discount > 0 ? <span className={styles.discount}>-{game.discount}%</span> : null}
        </div>
        <Link href={`/quiz?gameId=${game.id}`} className={styles.quizLink} aria-label={`Start quiz for ${game.name}`}>Quiz this game</Link>
        <p className={styles.platform}>{[game.windows && 'Win', game.mac && 'Mac', game.linux && 'Linux'].filter(Boolean).join(' · ') || 'Platform N/A'}</p>
        {game.tags ? <p className={styles.tags}>{game.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3).join(' · ')}</p> : null}
        {game.aboutTheGame ? <p className={styles.gameDesc}>{game.aboutTheGame.slice(0, 140)}</p> : null}
      </div>

    </article>
  )
}