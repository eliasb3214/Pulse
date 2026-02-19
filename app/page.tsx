<<<<<<< HEAD
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authConfig);
  return (
    <>
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="text-4xl">Home Page</h1>
        {!session ? (
          <>
            <Link
              href="/signin"
              className="mt-4 inline-block border border-white px-4 py-2">
              Sign in
            </Link>
            <Link
              href="/login"
              className="mt-4 inline-block border border-white px-4 py-2">
              Log in
            </Link>
          </>
        ) : (
          <Link
            href="/logout"
            className="mt-4 inline-block border border-white px-4 py-2">
            Log out
          </Link>
        )}
      </div>
    </>
  );
=======
'use client'

import { useEffect, useState } from 'react'

export const revalidate = 0

type CatalogueGame = {
  id: number
  name: string
  headerImage: string | null
}

export default function Home() {
  const [games, setGames] = useState<CatalogueGame[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const loadGames = async () => {
      try {
        const response = await fetch('/api/games')
        if (!response.ok) {
          throw new Error('Failed to load catalogue')
        }
        const payload = (await response.json()) as { games: CatalogueGame[] }
        if (isMounted) {
          setGames(payload.games)
          setError(null)
        }
      } catch (fetchError) {
        if (isMounted) {
          const message =
            fetchError instanceof Error ? fetchError.message : 'Failed to load catalogue'
          setError(message)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadGames()

    return () => {
      isMounted = false
    }
  }, [])

  const handleScrollToCatalogue = () => {
    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
      }}
    >
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 32px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(6px)',
        }}
        aria-label="Primary"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            aria-hidden="true"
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
            <span style={{ fontSize: 12, letterSpacing: '0.16em', opacity: 0.7 }}>
              FORGE
            </span>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Pulse</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="button"
            className="pulse-button pulse-button-solid"
            style={{
              background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
              color: '#0f091d',
              border: 'none',
              padding: '8px 16px',
              borderRadius: 10,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 10px 22px rgba(88, 214, 255, 0.25)',
            }}
          >
            Login
          </button>
          <button
            type="button"
            className="pulse-button pulse-button-solid"
            style={{
              background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
              color: '#0f091d',
              border: 'none',
              padding: '8px 16px',
              borderRadius: 10,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 10px 22px rgba(88, 214, 255, 0.25)',
            }}
          >
            Sign up
          </button>
        </div>
      </nav>

      <section
        style={{
          display: 'grid',
          gap: 24,
          padding: '80px 32px',
          maxWidth: 980,
          margin: '0 auto',
        }}
      >
        <p style={{ letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.7 }}>
          Steam-like discovery, reimagined
        </p>
        <h1 style={{ fontSize: 44, margin: 0, lineHeight: 1.1 }}>
          Pulse by Forge helps you discover the next game you love.
        </h1>
        <p style={{ fontSize: 18, maxWidth: 640, opacity: 0.85 }}>
          Explore a massive catalogue, take quick quizzes, and get personalized
          recommendations tailored to your play style.
        </p>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="pulse-button pulse-button-primary"
            style={{
              background: '#f5f2ff',
              color: '#1b102c',
              border: 'none',
              padding: '12px 20px',
              borderRadius: 12,
              fontWeight: 700,
              cursor: 'pointer',
            }}
            onClick={handleScrollToCatalogue}
          >
            Start discovering
          </button>
          <button
            type="button"
            className="pulse-button pulse-button-ghost"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#f5f2ff',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '12px 20px',
              borderRadius: 12,
              cursor: 'pointer',
            }}
            onClick={handleScrollToCatalogue}
          >
            Browse catalogue
          </button>
        </div>
      </section>

      <section
        id="catalogue"
        style={{
          padding: '0 32px 96px',
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            display: 'grid',
            gap: 24,
          }}
        >
          <div style={{ display: 'grid', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 28 }}>Catalogue</h2>
            <p style={{ margin: 0, opacity: 0.75 }}>
              {isLoading
                ? 'Loading the Pulse library...'
                : error
                  ? 'We could not load the catalogue right now.'
                  : `Showing ${games.length} games from the Pulse library.`}
            </p>
          </div>

          <div className="catalogue-grid">
            {games.map((game) => (
              <div key={game.id} className="catalogue-card">
                {game.headerImage ? (
                  <img src={game.headerImage} alt={game.name} loading="lazy" />
                ) : (
                  <div className="catalogue-fallback" aria-hidden="true">
                    <span>{game.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                )}
                <div className="catalogue-overlay">
                  <span>{game.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .pulse-button {
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease,
            background 0.2s ease, color 0.2s ease;
          transform: translateY(0);
        }

        .pulse-button:hover {
          transform: translateY(-2px) scale(1.01);
        }

        .pulse-button-primary:hover {
          box-shadow: 0 12px 22px rgba(245, 242, 255, 0.2);
        }

        .pulse-button-solid:hover {
          box-shadow: 0 14px 28px rgba(88, 214, 255, 0.35);
        }

        .pulse-button-ghost:hover {
          border-color: rgba(255, 255, 255, 0.55);
          background: rgba(255, 255, 255, 0.12);
        }

        .catalogue-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }

        .catalogue-card {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 16px 30px rgba(7, 4, 16, 0.35);
          aspect-ratio: 3 / 4;
        }

        .catalogue-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.4s ease;
        }

        .catalogue-fallback {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          font-size: 32px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(255, 255, 255, 0.75);
          background: linear-gradient(135deg, rgba(141, 84, 255, 0.35), rgba(88, 214, 255, 0.2));
        }

        .catalogue-card:hover img {
          transform: scale(1.04);
        }

        .catalogue-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: flex-end;
          padding: 16px;
          background: linear-gradient(
            180deg,
            rgba(27, 16, 44, 0) 0%,
            rgba(27, 16, 44, 0.65) 60%,
            rgba(27, 16, 44, 0.95) 100%
          );
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .catalogue-card:hover .catalogue-overlay {
          opacity: 1;
        }

        .catalogue-overlay span {
          font-size: 18px;
          font-weight: 600;
        }
      `}</style>
    </main>
  )
>>>>>>> f484995 (Add start homepage with a small catalogue (AI Assisted))
}
