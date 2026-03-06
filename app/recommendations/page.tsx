'use client'

/**
 * Movie Recommendations page.
 * Loads games for a dropdown, user picks one and gets AI movie recommendations from the API.
 */
import Link from 'next/link'
import { useState, useEffect } from 'react'

/** Game option for the dropdown (from GET /api/games). */
type Game = {
  id: number
  appId?: number
  name: string
  website?: string | null
  headerImage?: string | null
}
/** Single recommendation returned by the API. */
type Rec = {
  movieId: number
  title?: string
  overview?: string
  relDate?: string
  reason: string
}

/** Shared card container style. */
const cardStyle: React.CSSProperties = {
  borderRadius: 14,
  border: '1px solid rgba(255, 255, 255, 0.12)',
  background: 'rgba(255, 255, 255, 0.05)',
  padding: 24,
  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
}

/** Sticky nav bar style. */
const navStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '20px 32px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  backdropFilter: 'blur(6px)',
  position: 'sticky',
  top: 0,
  zIndex: 20,
  backgroundColor: 'rgba(27, 16, 44, 0.8)',
}

/** Primary button style (e.g. Home, Get recommendations). */
const primaryButtonStyle: React.CSSProperties = {
  background: '#f5f2ff',
  color: '#1b102c',
  border: 'none',
  padding: '12px 24px',
  borderRadius: 12,
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: 15,
}

export default function RecommendationsPage() {
  const [games, setGames] = useState<Game[]>([])
  const [selectedGameId, setSelectedGameId] = useState<number | ''>('')
  const [loadingGames, setLoadingGames] = useState(true)
  const [result, setResult] = useState<{
    gameName: string
    catalogSize: number
    recommendations: Rec[]
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load games once on mount for the dropdown; cleanup avoids setState after unmount.
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        // Fetch with filters first, fall back to fewer filters if list is empty
        let res = await fetch(
          '/api/games?limit=500&sort=peak_ccu_desc&minPeakCcu=1000&hasEstimatedOwners=true'
        )
        if (!res.ok) throw new Error('Failed to load games')
        let data = await res.json()
        let list = data?.games ?? []
        if (list.length === 0 && !cancelled) {
          res = await fetch('/api/games?limit=500&sort=peak_ccu_desc&minPeakCcu=1000')
          if (res.ok) {
            data = await res.json()
            list = data?.games ?? []
          }
        }
        if (list.length === 0 && !cancelled) {
          res = await fetch('/api/games?limit=500&sort=peak_ccu_desc')
          if (res.ok) {
            data = await res.json()
            list = data?.games ?? []
          }
        }
        if (!cancelled) setGames(list)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load games')
      } finally {
        if (!cancelled) setLoadingGames(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  // useCallback? Optional: wrap in useCallback([selectedGameId]) for stable reference.
  const getRecommendations = async () => {
    if (selectedGameId === '' || selectedGameId < 1) return
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const res = await fetch('/api/recommendations/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: selectedGameId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to get recommendations')
        return
      }
      setResult({
        gameName: data.gameName ?? 'Unknown',
        catalogSize: data.catalogSize ?? 0,
        recommendations: data.recommendations ?? [],
      })
    } catch {
      setError('Request failed')
    } finally {
      setLoading(false)
    }
  }

  const game = games.find((g) => g.id === selectedGameId)
  const imgSrc =
    game?.headerImage ??
    game?.website ??
    (game?.appId
      ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appId}/header.jpg`
      : null)
  const disabled = loadingGames || selectedGameId === ''

  return (
    <main
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
        color: '#f5f2ff',
      }}
    >
      {/* Nav: Pulse logo + Home link */}
      <nav style={navStyle} aria-label="Primary">
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background:
                  'linear-gradient(135deg, rgba(141, 84, 255, 1), rgba(88, 214, 255, 1))',
                boxShadow: '0 8px 20px rgba(141, 84, 255, 0.35)',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 12, letterSpacing: '0.16em', opacity: 0.7 }}>FORGE</span>
              <span style={{ fontSize: 18, fontWeight: 700 }}>Pulse</span>
            </div>
          </div>
        </Link>
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <button type="button" style={primaryButtonStyle}>
            Home
          </button>
        </Link>
      </nav>

      <section
        style={{
          maxWidth: 800,
          margin: '0 auto',
          padding: 32,
          display: 'grid',
          gap: 24,
        }}
      >
        <h1 style={{ fontSize: 28, margin: 0 }}>Movie recommendations</h1>
        {/* Intro copy */}
        <p style={{ margin: 0, opacity: 0.85 }}>
          Pick a game you like. Get AI movie recommendations that match the game&apos;s vibe.
        </p>

        {/* Card: game dropdown + Get recommendations button */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label
                htmlFor="rec-game-select"
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 14,
                  fontWeight: 500,
                  opacity: 0.9,
                }}
              >
                Choose a game
              </label>
              <select
                id="rec-game-select"
                value={selectedGameId === '' ? '' : selectedGameId}
                onChange={(e) =>
                  setSelectedGameId(e.target.value ? Number(e.target.value) : '')
                }
                disabled={loadingGames}
                style={{
                  width: '100%',
                  maxWidth: 400,
                  background: 'rgba(26, 16, 43, 0.95)',
                  color: '#f5f2ff',
                  border: '1px solid rgba(255, 255, 255, 0.24)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 15,
                  outline: 'none',
                  cursor: loadingGames ? 'not-allowed' : 'pointer',
                  opacity: loadingGames ? 0.6 : 1,
                }}
              >
                <option value="">— Choose a game —</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={getRecommendations}
              disabled={disabled || loading}
              style={{
                ...primaryButtonStyle,
                opacity: disabled || loading ? 0.6 : 1,
                cursor: disabled || loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Loading…' : 'Get recommendations'}
            </button>
          </div>

          {/* Selected game: name + cover image (or Steam CDN fallback) */}
          {selectedGameId !== '' && game && (
            <div
              style={{
                marginTop: 20,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flexWrap: 'wrap',
              }}
            >
              {imgSrc ? (
                <div
                  style={{
                    width: 184,
                    height: 69,
                    borderRadius: 8,
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: 'rgba(0,0,0,0.2)',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: 184,
                    height: 69,
                    borderRadius: 8,
                    background:
                      'linear-gradient(135deg, rgba(141, 84, 255, 0.35), rgba(88, 214, 255, 0.2))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.7)',
                  }}
                >
                  {game.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <strong style={{ fontSize: 16 }}>Selected game</strong>
                <div style={{ opacity: 0.9, fontSize: 14 }}>{game.name}</div>
              </div>
            </div>
          )}

          {/* API or load error message */}
          {error && (
            <div
              role="alert"
              style={{
                marginTop: 16,
                padding: 12,
                borderRadius: 10,
                border: '1px solid rgba(239, 68, 68, 0.5)',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#fca5a5',
                fontSize: 14,
              }}
            >
              {error}
            </div>
          )}
        </div>

        {/* Result panel: recommendations list */}
        {result && (
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Recommendations for {result.gameName}</h2>
              <span style={{ fontSize: 13, opacity: 0.8 }}>
                From catalog of {result.catalogSize} movies
              </span>
            </div>
            {result.recommendations.length === 0 ? (
              <p style={{ margin: 0, opacity: 0.8, fontSize: 14 }}>No recommendations returned.</p>
            ) : (
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  listStyle: 'disc',
                }}
              >
                {result.recommendations.map((rec, i) => (
                  <li key={`${rec.movieId}-${i}`} style={{ lineHeight: 1.5 }}>
                    <strong style={{ fontSize: 14 }}>
                      {rec.title ?? `Movie #${rec.movieId}`}
                    </strong>
                    {rec.relDate && (
                      <span style={{ opacity: 0.8, fontSize: 13 }}> ({rec.relDate})</span>
                    )}
                    <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>{rec.reason}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </main>
  )
}
