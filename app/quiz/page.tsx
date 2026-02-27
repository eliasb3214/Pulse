'use client'
/**
 * Quiz Page - Game Quiz Discovery
 * Fetches games from API, lets user select one, generates AI quiz via POST /api/quiz/generate,
 * and displays questions with submit/score flow. Styled to match app theme.
 */
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useQuiz } from './useQuiz'
import { QuizGameSelector } from './QuizGameSelector'
import { QuizQuestions } from './QuizQuestions'
import { linkResetStyle, solidButtonStyle } from './quizStyles'

export default function QuizPage() {
  const { data: session, status } = useSession()
  const {
    games,
    selectedGameId,
    setSelectedGameId,
    quiz,
    answers,
    submitted,
    loadingGames,
    loadingQuiz,
    error,
    score,
    generateQuiz,
    setAnswer,
    submit,
  } = useQuiz()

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

        <QuizGameSelector
          games={games}
          selectedGameId={selectedGameId}
          onSelectGame={setSelectedGameId}
          onGenerate={generateQuiz}
          loadingGames={loadingGames}
          loadingQuiz={loadingQuiz}
          error={error}
        />

        {quiz && (
          <QuizQuestions
            quiz={quiz}
            answers={answers}
            submitted={submitted}
            score={score ?? 0}
            onSetAnswer={setAnswer}
            onSubmit={submit}
          />
        )}
      </section>
    </main>
  )
}
