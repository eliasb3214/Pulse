'use client'

import Link from 'next/link'
import type { Session } from 'next-auth'
import styles from './CatalogueNav.module.css'

type CatalogueNavProps = {
  session: Session | null
  status: 'loading' | 'authenticated' | 'unauthenticated'
}

/**
 * Top navigation for the catalogue with session-aware actions.
 */
export function CatalogueNav({ session, status }: CatalogueNavProps) {
  return (
    <nav className={styles.nav} aria-label="Primary">
      <Link href="/" className={styles.brandLink}>
        <div className={styles.brandContainer}>
          <div aria-hidden="true" className={styles.logoIcon} />
          <div className={styles.brandText}>
            <span className={styles.brandSmall}>FORGE</span>
            <span className={styles.brandTitle}>Pulse</span>
          </div>
        </div>
      </Link>

      <div className={styles.navButtons}>
        {status === 'loading' ? (
          <span className={styles.loadingText}>Loading...</span>
        ) : session ? (
          <Link href="/logout" className={styles.linkReset}>
            <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Logout</button>
          </Link>
        ) : (
          <>
            <Link href="/signin" className={styles.linkReset}>
              <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Sign In</button>
            </Link>
            <Link href="/login" className={styles.linkReset}>
              <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Login</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}