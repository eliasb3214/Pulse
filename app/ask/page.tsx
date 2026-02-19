'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function AskPage() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleAsk() {
    if (!question.trim()) return

    setLoading(true)
    setError(null)
    setAnswer(null)

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Request failed')
        return
      }

      setAnswer(data.answer ?? '')
    } catch {
      setError('Failed to connect to the server')
    } finally {
      setLoading(false)
    }
  }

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
          AI Ask
        </h1>
        <p className="mb-6 text-slate-600">
          Ask a question and get an answer from Google Gemini 2.5 Flash.
        </p>

        <div className="space-y-4">
          <label htmlFor="question" className="sr-only">
            Your question
          </label>
          <textarea
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your question here..."
            rows={4}
            disabled={loading}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-60"
          />

          <button
            type="button"
            onClick={handleAsk}
            disabled={loading || !question.trim()}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Asking…' : 'Ask'}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800"
          >
            {error}
          </div>
        )}

        {answer !== null && !error && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h2 className="mb-2 text-sm font-medium text-slate-700">Answer</h2>
            <p className="whitespace-pre-wrap text-slate-900">{answer}</p>
          </div>
        )}
      </div>
    </main>
  )
}
