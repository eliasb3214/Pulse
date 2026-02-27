import type { CSSProperties } from 'react'

export const solidButtonStyle: CSSProperties = {
  background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
  color: '#0f091d',
  border: 'none',
  padding: '8px 16px',
  borderRadius: 10,
  fontWeight: 600,
  cursor: 'pointer',
  boxShadow: '0 10px 22px rgba(88, 214, 255, 0.25)',
}

export const paginationButtonStyle: CSSProperties = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f5f2ff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '8px 14px',
  borderRadius: 10,
  cursor: 'pointer',
}

export const modeToggleButtonStyle: CSSProperties = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f5f2ff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '10px 12px',
  borderRadius: 10,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
}