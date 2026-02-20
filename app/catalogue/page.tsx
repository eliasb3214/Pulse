'use client'

import type { CSSProperties } from 'react'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

type CatalogueGame = {
  id: number
  appId: number
  name: string
  website: string | null
  releaseDate: string | null
  price: number
  discount: number
  developers: string | null
  publishers: string | null
  windows: boolean
  mac: boolean
  linux: boolean
}

type GamesResponse = {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  games: CatalogueGame[]
}

const DEFAULT_PAGE_SIZE = 24

const SORT_OPTIONS = [
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest Releases' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
  { value: 'discount_desc', label: 'Highest Discount' },
] as const

function CatalogueContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [searchInput, setSearchInput] = useState(searchParams.get('q') ?? '')
  const [gamesState, setGamesState] = useState<GamesResponse>({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    totalCount: 0,
    totalPages: 1,
    games: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [visibleGames, setVisibleGames] = useState<CatalogueGame[]>([])
  const [sentinelNode, setSentinelNode] = useState<HTMLDivElement | null>(null)
  const isFetchingNextPageRef = useRef(false)

  const currentPage = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1)
  const currentSort = searchParams.get('sort') ?? 'relevance'
  const isInfiniteMode = searchParams.get('mode') !== 'pagination'

  useEffect(() => {
    setSearchInput(searchParams.get('q') ?? '')
  }, [searchParams])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const currentQ = searchParams.get('q') ?? ''
      if (searchInput.trim() === currentQ) {
        return
      }

      const nextParams = new URLSearchParams(searchParams.toString())
      if (searchInput.trim()) {
        nextParams.set('q', searchInput.trim())
      } else {
        nextParams.delete('q')
      }
      nextParams.set('page', '1')
      router.replace(`/catalogue?${nextParams.toString()}`, { scroll: false })
    }, 350)

    return () => clearTimeout(timeoutId)
  }, [router, searchInput, searchParams])

  const requestQuery = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString())

    if (!params.get('page')) {
      params.set('page', '1')
    }
    if (!params.get('limit')) {
      params.set('limit', String(DEFAULT_PAGE_SIZE))
    }
    if (!params.get('sort')) {
      params.set('sort', 'price_asc')
    }

    return params.toString()
  }, [searchParams])

  useEffect(() => {
    const controller = new AbortController()

    const fetchGames = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/games?${requestQuery}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Failed to load games')
        }

        const payload = (await response.json()) as GamesResponse
        setGamesState(payload)
      } catch (fetchError) {
        if (controller.signal.aborted) {
          return
        }
        const message = fetchError instanceof Error ? fetchError.message : 'Failed to load games'
        setError(message)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    fetchGames()

    return () => controller.abort()
  }, [requestQuery])

  useEffect(() => {
    if (!isInfiniteMode) {
      setVisibleGames(gamesState.games)
      return
    }

    if (currentPage <= 1) {
      setVisibleGames(gamesState.games)
      return
    }

    setVisibleGames((previous) => {
      const existingIds = new Set(previous.map((game) => game.id))
      const additions = gamesState.games.filter((game) => !existingIds.has(game.id))
      return [...previous, ...additions]
    })
  }, [currentPage, gamesState.games, isInfiniteMode])

  useEffect(() => {
    if (!isInfiniteMode || !sentinelNode || isLoading || error) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0]
        if (!firstEntry?.isIntersecting) {
          return
        }
        if (isFetchingNextPageRef.current || currentPage >= gamesState.totalPages) {
          return
        }

        isFetchingNextPageRef.current = true
        goToPage(currentPage + 1)
      },
      { rootMargin: '200px 0px' }
    )

    observer.observe(sentinelNode)

    return () => {
      observer.disconnect()
    }
  }, [currentPage, error, gamesState.totalPages, isInfiniteMode, isLoading, sentinelNode])

  useEffect(() => {
    if (!isLoading) {
      isFetchingNextPageRef.current = false
    }
  }, [isLoading])

  const updateParam = (key: string, value?: string, resetPage = true) => {
    const nextParams = new URLSearchParams(searchParams.toString())

    if (value && value.trim().length > 0) {
      nextParams.set(key, value)
    } else {
      nextParams.delete(key)
    }

    if (resetPage) {
      nextParams.set('page', '1')
    }

    router.replace(`/catalogue?${nextParams.toString()}`, { scroll: false })
  }

  const updateBooleanParam = (key: string, enabled: boolean) => {
    updateParam(key, enabled ? 'true' : undefined)
  }

  const goToPage = (page: number) => {
    const safePage = Math.min(Math.max(page, 1), Math.max(1, gamesState.totalPages))
    const nextParams = new URLSearchParams(searchParams.toString())
    nextParams.set('page', String(safePage))
    router.replace(`/catalogue?${nextParams.toString()}`, { scroll: false })
  }

  const cards = isInfiniteMode ? visibleGames : gamesState.games
  const hasNoResults = !isLoading && !error && cards.length === 0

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
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backgroundColor: 'rgba(27, 16, 44, 0.8)',
        }}
        aria-label="Primary"
      >
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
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
              <span style={{ fontSize: 12, letterSpacing: '0.16em', opacity: 0.7 }}>FORGE</span>
              <span style={{ fontSize: 18, fontWeight: 700 }}>Pulse</span>
            </div>
          </div>
        </Link>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {status === 'loading' ? (
            <span style={{ opacity: 0.7, fontSize: 14 }}>Loading...</span>
          ) : session ? (
            <Link href="/logout" style={{ textDecoration: 'none' }}>
              <button type="button" style={solidButtonStyle}>
                Logout
              </button>
            </Link>
          ) : (
            <>
              <Link href="/signin" style={{ textDecoration: 'none' }}>
                <button type="button" style={solidButtonStyle}>
                  Sign In
                </button>
              </Link>
              <Link href="/login" style={{ textDecoration: 'none' }}>
                <button type="button" style={solidButtonStyle}>
                  Login
                </button>
              </Link>
            </>
          )}
        </div>
      </nav>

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
        <h1 style={{ fontSize: 44, margin: 0, lineHeight: 1.1 }}>
          Pulse helps you discover the next game you love.
        </h1>
        <p style={{ fontSize: 18, maxWidth: 760, opacity: 0.85, margin: 0 }}>
          Explore a massive catalogue, take quick quizzes, and get personalized recommendations tailored to your play style.
        </p>

        <div className="hero-search-wrap">
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by title or game description..."
            aria-label="Search games"
            className="hero-search-input"
          />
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
            maxWidth: 1200,
            margin: '0 auto',
            display: 'grid',
            gap: 20,
            gridTemplateColumns: '280px 1fr',
            alignItems: 'start',
          }}
          className="catalogue-layout"
        >
          <FilterSidebar
            values={{
              genres: searchParams.get('genres') ?? '',
              categories: searchParams.get('categories') ?? '',
              tags: searchParams.get('tags') ?? '',
              minPrice: searchParams.get('minPrice') ?? '',
              maxPrice: searchParams.get('maxPrice') ?? '',
              windows: searchParams.get('windows') === 'true',
              mac: searchParams.get('mac') === 'true',
              linux: searchParams.get('linux') === 'true',
              discountOnly: searchParams.get('discountOnly') === 'true',
            }}
            onTextChange={updateParam}
            onBooleanChange={updateBooleanParam}
          />

          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'grid', gap: 4 }}>
                <h2 style={{ margin: 0, fontSize: 28 }}>Catalogue</h2>
                <p style={{ margin: 0, opacity: 0.75 }}>
                  {isLoading
                    ? 'Loading games...'
                    : error
                      ? 'Failed to load catalogue.'
                      : `Showing page ${gamesState.page} of ${gamesState.totalPages} · ${gamesState.totalCount.toLocaleString()} results`}
                </p>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ opacity: 0.8 }}>Sort</span>
                <select
                  value={currentSort}
                  onChange={(event) => updateParam('sort', event.target.value)}
                  className="catalogue-select"
                  aria-label="Sort catalogue"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                className="pulse-button"
                style={modeToggleButtonStyle}
                onClick={() => updateParam('mode', isInfiniteMode ? 'pagination' : 'infinite')}
              >
                {isInfiniteMode ? 'Use pagination' : 'Use infinite scroll'}
              </button>
            </div>

            {isLoading ? (
              <CatalogueSkeletonGrid />
            ) : error ? (
              <div className="panel-box">{error}</div>
            ) : hasNoResults ? (
              <div className="panel-box">No games matched your filters.</div>
            ) : (
              <div className="catalogue-grid">
                {cards.map((game) => (
                  <GameCard key={game.id} game={game} />
                ))}
              </div>
            )}

            {isInfiniteMode ? (
              <div style={{ display: 'grid', gap: 10 }}>
                <p style={{ margin: 0, textAlign: 'center', opacity: 0.8, fontSize: 13 }}>
                  Loaded {cards.length} of {gamesState.totalCount.toLocaleString()} games
                </p>
                {currentPage < gamesState.totalPages ? (
                  <div
                    ref={setSentinelNode}
                    style={{ height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.14)' }}
                    aria-hidden="true"
                  />
                ) : (
                  <p style={{ margin: 0, textAlign: 'center', opacity: 0.7, fontSize: 13 }}>
                    You reached the end of this result set.
                  </p>
                )}
              </div>
            ) : (
              <Pagination
                page={currentPage}
                totalPages={gamesState.totalPages}
                disabled={isLoading || !!error}
                onPrevious={() => goToPage(currentPage - 1)}
                onNext={() => goToPage(currentPage + 1)}
              />
            )}
          </div>
        </div>
      </section>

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

        .catalogue-select {
          background: rgba(26, 16, 43, 0.95);
          color: #f5f2ff;
          border: 1px solid rgba(255, 255, 255, 0.24);
          border-radius: 10px;
          padding: 10px 12px;
          min-width: 190px;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
        }

        .catalogue-select:hover {
          background: rgba(34, 21, 55, 0.98);
          border-color: rgba(255, 255, 255, 0.34);
        }

        .catalogue-select:focus {
          border-color: rgba(141, 84, 255, 0.92);
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.26);
          background: rgba(34, 21, 55, 0.98);
        }

        .catalogue-select option {
          background: #26173f;
          color: #f5f2ff;
        }

        .catalogue-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 16px;
        }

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

        .panel-box {
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          background: rgba(255, 255, 255, 0.05);
          padding: 16px;
          color: rgba(245, 242, 255, 0.88);
        }

        @media (max-width: 1020px) {
          .catalogue-layout {
            grid-template-columns: 1fr !important;
          }

          .hero-search-wrap {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  )
}

type FilterSidebarProps = {
  values: {
    genres: string
    categories: string
    tags: string
    minPrice: string
    maxPrice: string
    windows: boolean
    mac: boolean
    linux: boolean
    discountOnly: boolean
  }
  onTextChange: (key: string, value?: string, resetPage?: boolean) => void
  onBooleanChange: (key: string, enabled: boolean) => void
}

function FilterSidebar({ values, onTextChange, onBooleanChange }: FilterSidebarProps) {
  return (
    <aside
      className="filter-card"
      style={{
        borderRadius: 14,
        border: '1px solid rgba(255, 255, 255, 0.12)',
        background: 'rgba(255, 255, 255, 0.05)',
        padding: 16,
        display: 'grid',
        gap: 12,
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      <h3 style={{ margin: 0, fontSize: 18 }}>Filters</h3>

      <LabeledInput
        label="Genres"
        value={values.genres}
        placeholder="Single-Player, Multi-Player"
        onChange={(value) => onTextChange('genres', value)}
      />
      <LabeledInput
        label="Categories"
        value={values.categories}
        placeholder="Triple AAA Games"
        onChange={(value) => onTextChange('categories', value)}
      />
      <LabeledInput
        label="Tags"
        value={values.tags}
        placeholder="Indie, Sports"
        onChange={(value) => onTextChange('tags', value)}
      />

      <div className="price-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <LabeledInput
          label="Min Price"
          value={values.minPrice}
          placeholder="0"
          onChange={(value) => onTextChange('minPrice', value)}
          inputMode="decimal"
        />
        <LabeledInput
          label="Max Price"
          value={values.maxPrice}
          placeholder="60"
          onChange={(value) => onTextChange('maxPrice', value)}
          inputMode="decimal"
        />
      </div>

      <FilterCheckbox
        checked={values.discountOnly}
        label="Discount only"
        onChange={(checked) => onBooleanChange('discountOnly', checked)}
      />
      <FilterCheckbox
        checked={values.windows}
        label="Windows"
        onChange={(checked) => onBooleanChange('windows', checked)}
      />
      <FilterCheckbox checked={values.mac} label="Mac" onChange={(checked) => onBooleanChange('mac', checked)} />
      <FilterCheckbox
        checked={values.linux}
        label="Linux"
        onChange={(checked) => onBooleanChange('linux', checked)}
      />

      <style jsx>{`
        .filter-card {
          min-width: 0;
          width: 100%;
          max-width: 100%;
        }

        .price-grid {
          min-width: 0;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important;
        }
      `}</style>
    </aside>
  )
}

type LabeledInputProps = {
  label: string
  value: string
  placeholder: string
  onChange: (value: string) => void
  inputMode?: 'text' | 'decimal'
}

function LabeledInput({ label, value, placeholder, onChange, inputMode = 'text' }: LabeledInputProps) {
  return (
    <label className="filter-label" style={{ display: 'grid', gap: 6, fontSize: 13 }}>
      <span style={{ opacity: 0.82 }}>{label}</span>
      <input
        className="filter-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        style={{
          height: 36,
          borderRadius: 10,
          border: '1px solid rgba(255, 255, 255, 0.16)',
          background: 'rgba(10, 8, 21, 0.52)',
          color: '#f5f2ff',
          padding: '0 12px',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      />

      <style jsx>{`
        .filter-label {
          min-width: 0;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }

        .filter-input {
          min-width: 0;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
        }

        .filter-input:focus {
          outline: none;
          border-color: rgba(141, 84, 255, 0.92);
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.22);
        }
      `}</style>
    </label>
  )
}

type FilterCheckboxProps = {
  checked: boolean
  label: string
  onChange: (checked: boolean) => void
}

function FilterCheckbox({ checked, label, onChange }: FilterCheckboxProps) {
  return (
    <label
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'center',
        fontSize: 14,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  )
}

function GameCard({ game }: { game: CatalogueGame }) {
  return (
    <article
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
        <h4 style={{ margin: 0, fontSize: 15, lineHeight: 1.25 }}>{game.name}</h4>
        <p style={{ margin: 0, opacity: 0.7, fontSize: 12 }}>
          {game.developers || game.publishers || 'Unknown studio'}
        </p>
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
        <p style={{ margin: 0, opacity: 0.62, fontSize: 12 }}>
          {[game.windows && 'Win', game.mac && 'Mac', game.linux && 'Linux'].filter(Boolean).join(' · ') ||
            'Platform N/A'}
        </p>
      </div>
    </article>
  )
}

function CatalogueSkeletonGrid() {
  return (
    <div className="catalogue-grid" aria-hidden="true">
      {Array.from({ length: DEFAULT_PAGE_SIZE }).map((_, index) => (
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

type PaginationProps = {
  page: number
  totalPages: number
  disabled: boolean
  onPrevious: () => void
  onNext: () => void
}

function Pagination({ page, totalPages, disabled, onPrevious, onNext }: PaginationProps) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 10, alignItems: 'center', paddingTop: 6 }}>
      <button
        type="button"
        onClick={onPrevious}
        disabled={disabled || page <= 1}
        className="pulse-button"
        style={paginationButtonStyle}
      >
        Previous
      </button>
      <span style={{ fontSize: 14, opacity: 0.8 }}>
        Page {Math.min(page, totalPages)} of {totalPages}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={disabled || page >= totalPages}
        className="pulse-button"
        style={paginationButtonStyle}
      >
        Next
      </button>
    </div>
  )
}

const solidButtonStyle: CSSProperties = {
  background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
  color: '#0f091d',
  border: 'none',
  padding: '8px 16px',
  borderRadius: 10,
  fontWeight: 600,
  cursor: 'pointer',
  boxShadow: '0 10px 22px rgba(88, 214, 255, 0.25)',
}

const primaryButtonStyle: CSSProperties = {
  background: '#f5f2ff',
  color: '#1b102c',
  border: 'none',
  padding: '12px 20px',
  borderRadius: 12,
  fontWeight: 700,
  cursor: 'pointer',
}

const ghostButtonStyle: CSSProperties = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f5f2ff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '12px 20px',
  borderRadius: 12,
  cursor: 'pointer',
}

const paginationButtonStyle: CSSProperties = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f5f2ff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '8px 14px',
  borderRadius: 10,
  cursor: 'pointer',
}

const modeToggleButtonStyle: CSSProperties = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f5f2ff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '10px 12px',
  borderRadius: 10,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
}

export default function CataloguePage() {
  return (
    <Suspense fallback={<div style={{ padding: 32, textAlign: 'center', color: '#f5f2ff' }}>Loading catalogue...</div>}>
      <CatalogueContent />
    </Suspense>
  )
}
