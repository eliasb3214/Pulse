import Link from 'next/link'

import styles from '../styles.module.css'

/**
 * Loading view for community post detail page.
 */
export function PostDetailLoadingState() {
  return (
    <main className={styles.stateMain}>
      <div className={styles.stateText}>Loading post...</div>
    </main>
  )
}

type PostDetailErrorStateProps = {
  message: string
}

/**
 * Error/not-found view for community post detail page.
 */
export function PostDetailErrorState({ message }: PostDetailErrorStateProps) {
  return (
    <main className={styles.stateMain}>
      <div className={styles.stateErrorWrap}>
        <p className={styles.stateErrorText}>{message}</p>
        <Link href="/community" className={styles.backLink}>
          ← Back to community
        </Link>
      </div>
    </main>
  )
}
