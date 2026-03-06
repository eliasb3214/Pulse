'use client'

import { useSession } from 'next-auth/react'
import { useParams } from 'next/navigation'

import { CommunityDetailNav } from './components/CommunityDetailNav'
import { PostCommentsSection } from './components/PostCommentsSection'
import { PostDetailContent } from './components/PostDetailContent'
import { PostDetailErrorState, PostDetailLoadingState } from './components/PostDetailStates'
import { usePostDetail } from './hooks/usePostDetail'
import styles from './styles.module.css'

export default function PostDetailPage() {
  const params = useParams()
  const postId = params.id as string
  const { data: session } = useSession()
  const {
    post,
    isLoading,
    error,
    newComment,
    setNewComment,
    isSubmittingComment,
    commentError,
    isAuthorAvatarBroken,
    brokenCommentAvatars,
    handleAddComment,
    markAuthorAvatarBroken,
    markCommentAvatarBroken,
  } = usePostDetail({ postId, session })

  if (isLoading) {
    return <PostDetailLoadingState />
  }

  if (error || !post) {
    return <PostDetailErrorState message={error || 'Post not found'} />
  }

  return (
    <main className={styles.pageMain}>
      <CommunityDetailNav />

      <section className={styles.sectionWrap}>
        <PostDetailContent
          post={post}
          isAuthorAvatarBroken={isAuthorAvatarBroken}
          onAuthorAvatarError={markAuthorAvatarBroken}
        />
        <PostCommentsSection
          session={session}
          comments={post.comments}
          newComment={newComment}
          isSubmittingComment={isSubmittingComment}
          commentError={commentError}
          brokenCommentAvatars={brokenCommentAvatars}
          onNewCommentChange={setNewComment}
          onSubmitComment={handleAddComment}
          onCommentAvatarError={markCommentAvatarBroken}
        />
      </section>
    </main>
  )
}
