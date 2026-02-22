'use client'

import type { Game } from './useQuiz'
import { cardStyle, primaryButtonStyle } from './quizStyles'

type QuizGameSelectorProps = {
  games: Game[]
  selectedGameId: number | ''
  onSelectGame: (id: number | '') => void
  onGenerate: () => void
  loadingGames: boolean
  loadingQuiz: boolean
  error: string | null
}

/**
 * Select control for choosing a game and triggering quiz generation.
 */
export function QuizGameSelector({
  games,
  selectedGameId,
  onSelectGame,
  onGenerate,
  loadingGames,
  loadingQuiz,
  error,
}: QuizGameSelectorProps) {
  const disabled = loadingGames || loadingQuiz || selectedGameId === ''
  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16 }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label
            htmlFor="game-select"
            style={{ display: 'block', marginBottom: 6, fontSize: 14, fontWeight: 500, opacity: 0.9 }}
          >
            Select a game
          </label>
          <select
            id="game-select"
            value={selectedGameId === '' ? '' : selectedGameId}
            onChange={(e) => onSelectGame(e.target.value ? Number(e.target.value) : '')}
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
            {games.map((g) => (
              <option key={g.id} value={g.id} style={{ background: '#26173f', color: '#f5f2ff' }}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onGenerate}
          disabled={disabled}
          style={{
            ...primaryButtonStyle,
            opacity: disabled ? 0.6 : 1,
            cursor: disabled ? 'not-allowed' : 'pointer',
            padding: '12px 24px',
          }}
        >
          {loadingQuiz ? 'Generating…' : 'Generate quiz'}
        </button>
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
            marginTop: 16,
          }}
        >
          {error}
        </div>
      )}

      <style jsx>{`
        .quiz-select:hover {
          background: rgba(34, 21, 55, 0.98) !important;
          border-color: rgba(255, 255, 255, 0.34) !important;
        }
        .quiz-select:focus {
          border-color: rgba(141, 84, 255, 0.92) !important;
          box-shadow: 0 0 0 3px rgba(141, 84, 255, 0.26) !important;
        }
      `}</style>
    </div>
  )
}
