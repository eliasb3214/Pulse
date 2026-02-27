'use client'

import type { Quiz } from './useQuiz'
import { cardStyle, primaryButtonStyle } from './quizStyles'

type QuizQuestionsProps = {
  quiz: Quiz
  answers: number[]
  submitted: boolean
  score: number
  onSetAnswer: (questionIndex: number, optionIndex: number) => void
  onSubmit: () => void
}

/**
 * Renders quiz questions and handles answer selection UI.
 */
export function QuizQuestions({
  quiz,
  answers,
  submitted,
  score,
  onSetAnswer,
  onSubmit,
}: QuizQuestionsProps) {
  return (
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
                    onChange={() => onSetAnswer(qi, oi)}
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
          onClick={onSubmit}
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
  )
}
