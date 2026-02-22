'use client'

import Link from 'next/link'
import type { Session } from 'next-auth'

import { solidButtonStyle } from '../styles'

type CatalogueNavProps = {
  session: Session | null
  status: 'loading' | 'authenticated' | 'unauthenticated'
}

/**
 * Top navigation for the catalogue with session-aware actions.
 */
export function CatalogueNav({ session, status }: CatalogueNavProps) {
  return (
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
              background: 'linear-gradient(135deg, rgba(141, 84, 255, 1), rgba(88, 214, 255, 1))',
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
        {status === 'loading' ? (
          <span style={{ opacity: 0.7, fontSize: 14 }}>Loading...</span>
        ) : session ? (
          <Link href="/logout" style={{ textDecoration: 'none' }}>
            <button type="button" style={solidButtonStyle}>
              Logout
            </button>
          </Link>
        ) : (
          <>
            <Link href="/signin" style={{ textDecoration: 'none' }}>
              <button type="button" style={solidButtonStyle}>
                Sign In
              </button>
            </Link>
            <Link href="/login" style={{ textDecoration: 'none' }}>
              <button type="button" style={solidButtonStyle}>
                Login
              </button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}