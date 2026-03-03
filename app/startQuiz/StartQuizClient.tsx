'use client'

import { useMemo, useState } from 'react'

type Question = {
  key: string
  title: string
  options: { value: string; label: string }[]
}

const questions: Question[] = [
  {
    key: 'releaseEra',
    title: 'Question 1: Which release era do you mostly want to play?',
    options: [
      { value: 'brand_new', label: 'Brand new (last 1–3 years)' },
      { value: 'modern', label: 'Modern (last 4–8 years)' },
      { value: 'classics', label: 'Classics (9–15 years ago)' },
      { value: 'retro', label: 'Retro/older (16+ years)' },
    ],
  },
  {
    key: 'priceRange',
    title: 'Question 2: What price range are you most comfortable with?',
    options: [
      { value: 'free', label: 'Free-to-play' },
      { value: 'under_10', label: 'Under $10' },
      { value: '10_30', label: '$10–$30' },
      { value: '30_60', label: '$30–$60' },
      { value: 'any', label: 'Any price is fine' },
    ],
  },
  {
    key: 'genre',
    title: 'Question 3: Pick the genre you’re most interested in right now.',
    options: [
      { value: 'action_adventure', label: 'Action / Adventure' },
      { value: 'rpg', label: 'RPG' },
      { value: 'strategy', label: 'Strategy' },
      { value: 'simulation', label: 'Simulation' },
    ],
  },
  {
    key: 'mode',
    title: 'Question 4: Do you prefer single-player or multiplayer?',
    options: [
      { value: 'single', label: 'Single-player' },
      { value: 'coop', label: 'Co-op' },
      { value: 'competitive', label: 'Competitive multiplayer' },
      { value: 'any', label: 'Any' },
    ],
  },
  {
    key: 'trending',
    title: 'Question 5: How important is “latest and trending” to you?',
    options: [
      { value: 'very', label: 'Very important' },
      { value: 'somewhat', label: 'Somewhat important' },
      { value: 'not', label: 'Not important' },
      { value: 'prefer_older', label: 'I actively prefer older games' },
    ],
  },
  {
    key: 'publisher',
    title: 'Question 6: Is there a publisher in this list that interests you?',
    options: [
      { value: 'ubisoft', label: 'Ubisoft' },
      { value: 'rockstar', label: 'Rockstar Games' },
      { value: 'valve', label: 'Valve' },
      { value: 'ea', label: 'Electronic Arts' },
      { value: 'none', label: "I don't know any of them" },
    ],
  },
]

export default function StartQuizClient() {
  const [answers, setAnswers] = useState<Record<string, string>>({})

  const allAnswered = useMemo(() => {
    return questions.every((q) => Boolean(answers[q.key]))
  }, [answers])

  return (
    <>
      <div style={{ display: 'grid', gap: 18, marginTop: 12, maxWidth: 720 }}>
        {questions.map((q) => (
          <fieldset
            key={q.key}
            style={{
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 12,
              padding: 16,
            }}
          >
            <legend style={{ padding: '0 8px', fontWeight: 600 }}>{q.title}</legend>
            {q.options.map((opt) => (
              <label key={opt.value} style={{ display: 'block', marginTop: 10 }}>
                <input
                  type="radio"
                  name={q.key}
                  value={opt.value}
                  checked={answers[q.key] === opt.value}
                  onChange={() => setAnswers((prev) => ({ ...prev, [q.key]: opt.value }))}
                />{' '}
                {opt.label}
              </label>
            ))}
          </fieldset>
        ))}
      </div>

      <button
        type="button"
        disabled={!allAnswered}
        aria-disabled={!allAnswered}
        style={{
          marginTop: 16,
          opacity: allAnswered ? 1 : 0.55,
          cursor: allAnswered ? 'pointer' : 'not-allowed',
        }}
      >
        <h3>Submit</h3>
      </button>
    </>
  )
}
