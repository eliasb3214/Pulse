import Link from 'next/link'

import styles from '../styles.module.css'

/**
 * Top brand nav for the post detail page.
 */
export function CommunityDetailNav() {
  return (
    <nav className={styles.nav}>
      <Link href="/" className={styles.brandLink}>
        <div className={styles.brandContainer}>
          <div className={styles.logoIcon} />
          <div className={styles.brandText}>
            <span className={styles.brandSmall}>FORGE</span>
            <span className={styles.brandTitle}>Pulse</span>
          </div>
        </div>
      </Link>
    </nav>
  )
}
