'use client'

import Image from 'next/image'
import Link from 'next/link'

import type { CatalogueGame } from '../types'

type GameCardProps = {
  game: CatalogueGame
}

/**
 * Renders a single game card with image fallback and pricing details.
 */
export function GameCard({ game }: GameCardProps) {
  return (
    <article
      title={game.aboutTheGame ?? ''}
      style={{
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        background: 'rgba(255, 255, 255, 0.04)',
        display: 'grid',
      }}
    >
      {game.website ? (
        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            overflow: 'hidden',
          }}
        >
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
        <div
          aria-hidden="true"
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            display: 'grid',
            placeItems: 'center',
            background: 'linear-gradient(135deg, rgba(141, 84, 255, 0.35), rgba(88, 214, 255, 0.2))',
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: 'rgba(255,255,255,0.7)',
          }}
        >
          {game.name.slice(0, 2).toUpperCase()}
        </div>
      )}

      <div style={{ padding: 12, display: 'grid', gap: 7 }}>
        <h4 style={{ margin: 0, fontSize: 15, lineHeight: 1.25 }}>
          <Link href={`/catalogue/${game.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            {game.name}
          </Link>
        </h4>
        <p style={{ margin: 0, opacity: 0.7, fontSize: 12 }}>
          {game.developers || game.publishers || 'Unknown studio'}
        </p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, opacity: 0.85 }}>★ {game.userScore ?? 0}</span>
          <span style={{ fontSize: 12, opacity: 0.6 }}>({(game.positive ?? 0) + (game.negative ?? 0)} reviews)</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600 }}>${game.price.toFixed(2)}</span>
          {game.discount > 0 ? (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#83f2b5',
                backgroundColor: 'rgba(131, 242, 181, 0.12)',
                borderRadius: 999,
                padding: '4px 8px',
              }}
            >
              -{game.discount}%
            </span>
          ) : null}
        </div>
        <Link
          href={`/quiz?gameId=${game.id}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            padding: '8px 10px',
            fontSize: 12,
            fontWeight: 700,
            color: '#f5f2ff',
            textDecoration: 'none',
            background: 'linear-gradient(135deg, rgba(141, 84, 255, 0.9), rgba(88, 214, 255, 0.9))',
          }}
          aria-label={`Start quiz for ${game.name}`}
        >
          Quiz this game
        </Link>
        <p style={{ margin: 0, opacity: 0.62, fontSize: 12 }}>
          {[game.windows && 'Win', game.mac && 'Mac', game.linux && 'Linux'].filter(Boolean).join(' · ') ||
            'Platform N/A'}
        </p>
        {game.tags ? (
          <p style={{ margin: 0, opacity: 0.72, fontSize: 12 }}>
            {game.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 3).join(' · ')}
          </p>
        ) : null}
        {game.aboutTheGame ? (
          <p style={{ margin: 0, opacity: 0.0, fontSize: 12, transition: 'opacity 0.15s ease' }} className="game-desc">
            {game.aboutTheGame.slice(0, 140)}
          </p>
        ) : null}
      </div>

      <style jsx>{`
        article:hover .game-desc { opacity: 0.82; }
      `}</style>
    </article>
  )
}