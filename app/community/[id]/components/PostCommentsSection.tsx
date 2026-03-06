import Link from 'next/link'
import type { Session } from 'next-auth'
import type { FormEvent } from 'react'

import type { Comment } from '../types'
import { getInitial } from '../utils'
import styles from '../styles.module.css'

type PostCommentsSectionProps = {
  session: Session | null
  comments: Comment[]
  newComment: string
  isSubmittingComment: boolean
  commentError: string | null
  brokenCommentAvatars: Record<string, boolean>
  onNewCommentChange: (value: string) => void
  onSubmitComment: (event: FormEvent) => void
  onCommentAvatarError: (commentId: string) => void
}

/**
 * Comment composer and list for community post detail pages.
 */
export function PostCommentsSection({
  session,
  comments,
  newComment,
  isSubmittingComment,
  commentError,
  brokenCommentAvatars,
  onNewCommentChange,
  onSubmitComment,
  onCommentAvatarError,
}: PostCommentsSectionProps) {
  return (
    <div className={styles.commentsSection}>
      <h3 className={styles.commentsHeading}>Comments</h3>

      {session ? (
        <form onSubmit={onSubmitComment} className={styles.commentForm}>
          <textarea
            value={newComment}
            onChange={(event) => onNewCommentChange(event.target.value)}
            placeholder="Share your thoughts..."
            className={styles.commentTextarea}
          />
          {commentError ? <p className={styles.commentError}>{commentError}</p> : null}
          <button
            type="submit"
            disabled={!newComment.trim() || isSubmittingComment}
            className={styles.commentSubmitButton}
          >
            {isSubmittingComment ? 'Posting...' : 'Post comment'}
          </button>
        </form>
      ) : (
        <div className={styles.signInPromptBox}>
          <p className={styles.signInPromptText}>
            <Link href="/signin" className={styles.signInLink}>
              Sign in
            </Link>{' '}
            to comment on this post.
          </p>
        </div>
      )}

      {comments.length === 0 ? (
        <div className={styles.emptyComments}>No comments yet. Be the first to comment!</div>
      ) : (
        <div className={styles.commentsList}>
          {comments.map((comment) => (
            <div key={comment.id} className={styles.commentCard}>
              <div className={styles.commentHeader}>
                <div className={styles.commentAvatarShell}>
                  {comment.customer.profilePictureUrl && !brokenCommentAvatars[comment.id] ? (
                    <img
                      src={comment.customer.profilePictureUrl}
                      alt={comment.customer.name || 'User'}
                      onError={() => onCommentAvatarError(comment.id)}
                      className={styles.avatarImage}
                    />
                  ) : (
                    <span className={styles.commentAvatarInitial}>{getInitial(comment.customer.name || 'Anonymous')}</span>
                  )}
                </div>
                <div>
                  <p className={styles.commentAuthorName}>{comment.customer.name || 'Anonymous'}</p>
                  <p className={styles.commentDate}>
                    {new Date(comment.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
              <p className={styles.commentText}>{comment.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
