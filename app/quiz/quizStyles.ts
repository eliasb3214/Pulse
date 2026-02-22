import type { CSSProperties } from 'react'

/**
 * Shared style tokens for quiz UI elements.
 */

export const solidButtonStyle: CSSProperties = {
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

export const primaryButtonStyle: CSSProperties = {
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

export const linkResetStyle: CSSProperties = { textDecoration: 'none' }

export const cardStyle: CSSProperties = {
  borderRadius: 14,
  border: '1px solid rgba(255, 255, 255, 0.12)',
  background: 'rgba(255, 255, 255, 0.05)',
  padding: 32,
  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
}
