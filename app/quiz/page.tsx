'use client'

import Link from 'next/link'
import { useState, useCallback, useEffect } from 'react'

type Game = { id: number; name: string }
type QuizQuestion = { question: string; options: string[]; correctIndex: number }
type Quiz = { gameName: string; questions: QuizQuestion[] }

export default function QuizPage() {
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
        const res = await fetch('/api/games')
        if (!res.ok) throw new Error('Failed to load games')
        const data = await res.json()
        if (!cancelled) setGames(data)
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

  return (
    <main className="min-h-screen p-8 font-sans">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-6 inline-block text-sm text-slate-600 hover:text-slate-900"
        >
          ← Back to Pulse
        </Link>

        <h1 className="mb-2 text-2xl font-semibold text-slate-900">
          Game Quiz
        </h1>
        <p className="mb-6 text-slate-600">
          Choose a game from the database, then generate a quiz about it.
        </p>

        <div className="mb-6 space-y-3">
          <div>
            <label htmlFor="game-search" className="mb-1 block text-sm font-medium text-slate-700">
              Search games
            </label>
            <input
              id="game-search"
              type="text"
              value={gameSearch}
              onChange={(e) => setGameSearch(e.target.value)}
              placeholder="Type to filter games..."
              disabled={loadingGames}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
            />
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[200px] flex-1">
              <label htmlFor="game-select" className="mb-1 block text-sm font-medium text-slate-700">
                Select a game
              </label>
              <select
                id="game-select"
                value={selectedGameId === '' ? '' : selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value ? Number(e.target.value) : '')}
                disabled={loadingGames}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
              >
                <option value="">— Choose a game —</option>
                {filteredGames.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          <button
            type="button"
            onClick={generateQuiz}
            disabled={loadingGames || loadingQuiz || selectedGameId === ''}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingQuiz ? 'Generating…' : 'Generate quiz'}
          </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
          >
            {error}
          </div>
        )}

        {quiz && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-slate-800">
              Quiz: {quiz.gameName}
            </h2>

            {quiz.questions.map((q, qi) => (
              <fieldset
                key={qi}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <legend className="mb-2 text-sm font-medium text-slate-700">
                  Question {qi + 1}
                </legend>
                <p className="mb-3 text-slate-900">{q.question}</p>
                <div className="flex flex-col gap-2">
                  {q.options.map((opt, oi) => (
                    <label
                      key={oi}
                      className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 ${
                        submitted
                          ? oi === q.correctIndex
                            ? 'border-green-500 bg-green-50'
                            : answers[qi] === oi
                              ? 'border-red-400 bg-red-50'
                              : 'border-slate-200 bg-white'
                          : answers[qi] === oi
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${qi}`}
                        checked={answers[qi] === oi}
                        onChange={() => setAnswer(qi, oi)}
                        disabled={submitted}
                        className="h-4 w-4"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            {!submitted ? (
              <button
                type="button"
                onClick={submit}
                className="rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white hover:bg-indigo-700"
              >
                Submit answers
              </button>
            ) : (
              <div className="rounded-lg border border-slate-200 bg-slate-100 p-4">
                <p className="font-medium text-slate-800">
                  Score: {score} / {quiz.questions.length} correct
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
