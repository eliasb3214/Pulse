'use client'

import Link from 'next/link'
import { useState, useCallback, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import type { CSSProperties } from 'react'

type Game = { id: number; name: string }
type QuizQuestion = { question: string; options: string[]; correctIndex: number }
type Quiz = { gameName: string; questions: QuizQuestion[] }

const solidButtonStyle: CSSProperties = {
  background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
  color: '#0f091d',
  border: 'none',
  padding: '10px 20px',
  borderRadius: 10,
  fontWeight: 600,
  cursor: 'pointer',
  boxShadow: '0 10px 22px rgba(88, 214, 255, 0.25)',
  fontSize: 15,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
}

const primaryButtonStyle: CSSProperties = {
  background: '#f5f2ff',
  color: '#1b102c',
  border: 'none',
  padding: '14px 28px',
  borderRadius: 12,
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 16,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
}

const linkResetStyle: CSSProperties = { textDecoration: 'none' }

export default function QuizPage() {
  const { data: session, status } = useSession()
  const [games, setGames] = useState<Game[]>([])
  const [gameSearch, setGameSearch] = useState('')
  const [selectedGameId, setSelectedGameId] = useState<number | ''>('')
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [loadingGames, setLoadingGames] = useState(true)
  const [loadingQuiz, setLoadingQuiz] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch('/api/games?limit=500')
        if (!res.ok) throw new Error('Failed to load games')
        const data = await res.json()
        if (!cancelled) setGames(Array.isArray(data) ? data : (data?.games ?? []))
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load games')
      } finally {
        if (!cancelled) setLoadingGames(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const generateQuiz = useCallback(async () => {
    if (selectedGameId === '' || selectedGameId < 1) return

    setLoadingQuiz(true)
    setError(null)
    setQuiz(null)
    setAnswers([])
    setSubmitted(false)

    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId: selectedGameId }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Failed to generate quiz')
        return
      }

      setQuiz({ gameName: data.gameName, questions: data.questions })
      setAnswers(data.questions.map(() => -1))
    } catch {
      setError('Failed to connect to the server')
    } finally {
      setLoadingQuiz(false)
    }
  }, [selectedGameId])

  const setAnswer = useCallback((questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev]
      next[questionIndex] = optionIndex
      return next
    })
  }, [])

  const submit = useCallback(() => {
    setSubmitted(true)
  }, [])

  const score = quiz && submitted
    ? quiz.questions.filter((q, i) => answers[i] === q.correctIndex).length
    : null

  const searchLower = gameSearch.trim().toLowerCase()
  const filteredGames = searchLower
    ? games.filter(
        (g) =>
          g.name.toLowerCase().includes(searchLower) ||
          g.id === selectedGameId
      )
    : games

  const cardStyle: CSSProperties = {
    borderRadius: 14,
    border: '1px solid rgba(255, 255, 255, 0.12)',
    background: 'rgba(255, 255, 255, 0.05)',
    padding: 32,
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
        color: '#f5f2ff',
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
          <Link href="/profile" style={linkResetStyle}>
            <button type="button" style={solidButtonStyle}>
              Profile
            </button>
          </Link>
          {status === 'loading' ? (
            <span style={{ opacity: 0.7, fontSize: 14 }}>Loading...</span>
          ) : session ? (
            <Link href="/logout" style={linkResetStyle}>
              <button type="button" style={solidButtonStyle}>
                Logout
              </button>
            </Link>
          ) : (
            <>
              <Link href="/signin" style={linkResetStyle}>
                <button type="button" style={solidButtonStyle}>
                  Sign In
                </button>
              </Link>
              <Link href="/login" style={linkResetStyle}>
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
          maxWidth: 720,
          margin: '0 auto',
          padding: '56px 32px 96px',
          display: 'grid',
          gap: 24,
        }}
      >
        <Link href="/" style={{ ...linkResetStyle, color: '#58d6ff', fontWeight: 600, fontSize: 14 }}>
          ← Back to Pulse
        </Link>

        <div>
          <h1 style={{ fontSize: 36, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>
            Game Quiz
          </h1>
          <p style={{ margin: '8px 0 0', opacity: 0.85, fontSize: 18 }}>
            Choose a game from the database, then generate a quiz about it.
          </p>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'grid', gap: 16, marginBottom: 20 }}>
            <div>
              <label htmlFor="game-search" style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500, opacity: 0.9 }}>
                Search games
              </label>
              <input
                id="game-search"
                type="text"
                value={gameSearch}
                onChange={(e) => setGameSearch(e.target.value)}
                placeholder="Search games"
                disabled={loadingGames}
                className="quiz-search-input"
                style={{
                  width: '100%',
                  height: 46,
                  borderRadius: 10,
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  background: 'rgba(10, 8, 21, 0.6)',
                  color: '#f5f2ff',
                  padding: '0 14px',
                  fontSize: 15,
                  outline: 'none',
                }}
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <label htmlFor="game-select" style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500, opacity: 0.9 }}>
                  Select a game
                </label>
                <select
                  id="game-select"
                  value={selectedGameId === '' ? '' : selectedGameId}
                  onChange={(e) => setSelectedGameId(e.target.value ? Number(e.target.value) : '')}
                  disabled={loadingGames}
                  className="quiz-select"
                  style={{
                    width: '100%',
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
                  {filteredGames.map((g) => (
                    <option key={g.id} value={g.id} style={{ background: '#26173f', color: '#f5f2ff' }}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={generateQuiz}
                disabled={loadingGames || loadingQuiz || selectedGameId === ''}
                style={{
                  ...primaryButtonStyle,
                  opacity: loadingGames || loadingQuiz || selectedGameId === '' ? 0.6 : 1,
                  cursor: loadingGames || loadingQuiz || selectedGameId === '' ? 'not-allowed' : 'pointer',
                  padding: '12px 24px',
                }}
              >
                {loadingQuiz ? 'Generating…' : 'Generate quiz'}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                borderRadius: 10,
                border: '1px solid rgba(239, 68, 68, 0.5)',
                background: 'rgba(239, 68, 68, 0.12)',
                padding: 16,
                color: '#fca5a5',
                fontSize: 14,
              }}
            >
              {error}
            </div>
          )}
        </div>

        {quiz && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 24px', opacity: 0.95 }}>
              Quiz: {quiz.gameName}
            </h2>

            <div style={{ display: 'grid', gap: 20 }}>
              {quiz.questions.map((q, qi) => (
                <fieldset
                  key={qi}
                  style={{
                    borderRadius: 12,
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    padding: 20,
                    margin: 0,
                  }}
                >
                  <legend style={{ marginBottom: 12, fontSize: 14, fontWeight: 500, opacity: 0.9 }}>
                    Question {qi + 1}
                  </legend>
                  <p style={{ margin: '0 0 12px', fontSize: 16, opacity: 0.95 }}>{q.question}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {q.options.map((opt, oi) => (
                      <label
                        key={oi}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          cursor: submitted ? 'default' : 'pointer',
                          borderRadius: 10,
                          border: `1px solid ${
                            submitted
                              ? oi === q.correctIndex
                                ? 'rgba(34, 197, 94, 0.6)'
                                : answers[qi] === oi
                                  ? 'rgba(239, 68, 68, 0.5)'
                                  : 'rgba(255, 255, 255, 0.1)'
                              : answers[qi] === oi
                                ? 'rgba(141, 84, 255, 0.7)'
                                : 'rgba(255, 255, 255, 0.1)'
                          }`,
                          background:
                            submitted
                              ? oi === q.correctIndex
                                ? 'rgba(34, 197, 94, 0.12)'
                                : answers[qi] === oi
                                  ? 'rgba(239, 68, 68, 0.1)'
                                  : 'transparent'
                              : answers[qi] === oi
                                ? 'rgba(141, 84, 255, 0.15)'
                                : 'transparent',
                          padding: '12px 16px',
                          transition: 'border-color 0.2s ease, background 0.2s ease',
                        }}
                      >
                        <input
                          type="radio"
                          name={`q-${qi}`}
                          checked={answers[qi] === oi}
                          onChange={() => setAnswer(qi, oi)}
                          disabled={submitted}
                          style={{ width: 18, height: 18, accentColor: '#8d54ff' }}
                        />
                        <span style={{ fontSize: 15, opacity: 0.95 }}>{opt}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>

            {!submitted ? (
              <button
                type="button"
                onClick={submit}
                style={{
                  ...primaryButtonStyle,
                  marginTop: 24,
                }}
              >
                Submit answers
              </button>
            ) : (
              <div
                style={{
                  marginTop: 24,
                  borderRadius: 12,
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  padding: 20,
                }}
              >
                <p style={{ margin: 0, fontWeight: 600, fontSize: 18, opacity: 0.95 }}>
                  Score: {score} / {quiz.questions.length} correct
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      <style jsx>{`
        .quiz-search-input::placeholder {
          color: rgba(245, 242, 255, 0.55);
        }
        .quiz-search-input:focus {
          border-color: rgba(141, 84, 255, 0.92);
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.26);
        }
        .quiz-select:hover {
          background: rgba(34, 21, 55, 0.98) !important;
          border-color: rgba(255, 255, 255, 0.34) !important;
        }
        .quiz-select:focus {
          border-color: rgba(141, 84, 255, 0.92) !important;
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.26) !important;
        }
      `}</style>
    </main>
  )
}
