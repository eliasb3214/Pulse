import Link from 'next/link'

import type { Post } from '../types'
import { getInitial } from '../utils'
import styles from '../styles.module.css'

type PostDetailContentProps = {
  post: Post
  isAuthorAvatarBroken: boolean
  onAuthorAvatarError: () => void
}

/**
 * Main post body content for community post detail pages.
 */
export function PostDetailContent({
  post,
  isAuthorAvatarBroken,
  onAuthorAvatarError,
}: PostDetailContentProps) {
  return (
    <>
      <Link href="/community" className={styles.backLink}>
        ← Back to community
      </Link>

      <div className={styles.authorInfo}>
        <div className={styles.authorAvatarShell}>
          {post.customer.profilePictureUrl && !isAuthorAvatarBroken ? (
            <img
              src={post.customer.profilePictureUrl}
              alt={post.customer.name || 'User'}
              onError={onAuthorAvatarError}
              className={styles.avatarImage}
            />
          ) : (
            <span className={styles.authorAvatarInitial}>{getInitial(post.customer.name || post.customer.email)}</span>
          )}
        </div>
        <div>
          <h2 className={styles.authorName}>{post.customer.name || post.customer.email}</h2>
          <p className={styles.authorDate}>
            {new Date(post.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      {post.title ? <h1 className={styles.postTitle}>{post.title}</h1> : null}

      {post.imageUrl ? (
        <img src={post.imageUrl} alt={post.title || 'Post image'} className={styles.postImage} />
      ) : null}

      <p className={styles.postDescription}>{post.description}</p>
    </>
  )
}
