'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from 'next-auth'

import type { Post } from '../types'

type UsePostDetailArgs = {
  postId: string
  session: Session | null
}

/**
 * Handles post detail data loading and comment submission state.
 */
export function usePostDetail({ postId, session }: UsePostDetailArgs) {
  const [post, setPost] = useState<Post | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newComment, setNewComment] = useState('')
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [commentError, setCommentError] = useState<string | null>(null)
  const [isAuthorAvatarBroken, setIsAuthorAvatarBroken] = useState(false)
  const [brokenCommentAvatars, setBrokenCommentAvatars] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const res = await fetch(`/api/posts/${postId}`)
        if (!res.ok) {
          throw new Error('Post not found')
        }

        const data = (await res.json()) as Post
        setPost(data)
        setIsAuthorAvatarBroken(false)
        setBrokenCommentAvatars({})
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : 'Failed to load post')
      } finally {
        setIsLoading(false)
      }
    }

    fetchPost()
  }, [postId])

  const handleAddComment = async (event: FormEvent) => {
    event.preventDefault()
    if (!newComment.trim() || !session) {
      return
    }

    try {
      setIsSubmittingComment(true)
      setCommentError(null)

      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: newComment }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error((errorData as { error?: string }).error || 'Failed to add comment')
      }

      const createdComment = await res.json()
      setPost((previous) =>
        previous
          ? {
              ...previous,
              comments: [createdComment, ...previous.comments],
            }
          : null
      )
      setNewComment('')
    } catch (submitError) {
      setCommentError(submitError instanceof Error ? submitError.message : 'Failed to add comment')
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const markAuthorAvatarBroken = () => {
    setIsAuthorAvatarBroken(true)
  }

  const markCommentAvatarBroken = (commentId: string) => {
    setBrokenCommentAvatars((previous) => ({
      ...previous,
      [commentId]: true,
    }))
  }

  return {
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
  }
}
