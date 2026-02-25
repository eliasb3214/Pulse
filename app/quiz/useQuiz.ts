'use client'

import { useState, useCallback, useEffect } from 'react'

export type Game = { id: number; name: string }
export type QuizQuestion = { question: string; options: string[]; correctIndex: number }
export type Quiz = { gameName: string; questions: QuizQuestion[] }

/**
 * Client hook that loads games and manages quiz generation/answers.
 */
export function useQuiz() {
  const [games, setGames] = useState<Game[]>([])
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

  const score =
    quiz && submitted
      ? quiz.questions.filter((q, i) => answers[i] === q.correctIndex).length
      : null

  return {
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
  }
}
