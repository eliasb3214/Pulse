'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useParams } from 'next/navigation'

type Comment = {
  id: string
  comment: string
  createdAt: Date
  customer: {
    id: string
    name: string | null
    profilePictureUrl: string | null
  }
}

type Post = {
  id: string
  title: string | null
  description: string
  imageUrl: string | null
  createdAt: Date
  customerId: string
  comments: Comment[]
  customer: {
    id: string
    name: string | null
    email: string
    profilePictureUrl: string | null
  }
}

export default function PostDetailPage() {
  const params = useParams()
  const postId = params.id as string
  const { data: session } = useSession()
  const [post, setPost] = useState<Post | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newComment, setNewComment] = useState('')
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [commentError, setCommentError] = useState<string | null>(null)
  const [isAuthorAvatarBroken, setIsAuthorAvatarBroken] = useState(false)
  const [brokenCommentAvatars, setBrokenCommentAvatars] = useState<Record<string, boolean>>({})

  const getInitial = (value: string | null | undefined) =>
    value?.trim().charAt(0).toUpperCase() || 'U'

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setIsLoading(true)
        const res = await fetch(`/api/posts/${postId}`)
        if (!res.ok) throw new Error('Post not found')
        const data = await res.json()
        setPost(data)
        setIsAuthorAvatarBroken(false)
        setBrokenCommentAvatars({})
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load post')
      } finally {
        setIsLoading(false)
      }
    }
    fetchPost()
  }, [postId])

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || !session) return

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
        throw new Error(errorData.error || 'Failed to add comment')
      }

      const newCommentData = await res.json()
      
      // Add comment to post
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: [newCommentData, ...prev.comments],
            }
          : null
      )
      
      setNewComment('')
    } catch (e) {
      setCommentError(e instanceof Error ? e.message : 'Failed to add comment')
    } finally {
      setIsSubmittingComment(false)
    }
  }

  if (isLoading) {
    return (
      <main style={{ minHeight: '100vh', background: '#1b102c', color: '#f5f2ff', padding: 32 }}>
        <div style={{ textAlign: 'center', opacity: 0.7 }}>Loading post...</div>
      </main>
    )
  }

  if (error || !post) {
    return (
      <main style={{ minHeight: '100vh', background: '#1b102c', color: '#f5f2ff', padding: 32 }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#fca5a5' }}>{error || 'Post not found'}</p>
          <Link href="/community" style={{ color: '#58d6ff', textDecoration: 'none', fontWeight: 600 }}>
            ← Back to community
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
        color: '#f5f2ff',
      }}
    >
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '20px 32px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(6px)',
          backgroundColor: 'rgba(27, 16, 44, 0.8)',
        }}
      >
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background:
                  'linear-gradient(135deg, rgba(141, 84, 255, 1), rgba(88, 214, 255, 1))',
                boxShadow: '0 8px 20px rgba(141, 84, 255, 0.35)',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 12, letterSpacing: '0.16em', opacity: 0.7 }}>FORGE</span>
              <span style={{ fontSize: 18, fontWeight: 700 }}>Pulse</span>
            </div>
          </div>
        </Link>
      </nav>

      <section style={{ maxWidth: 720, margin: '0 auto', padding: '56px 32px 96px' }}>
        <Link href="/community" style={{ color: '#58d6ff', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
          ← Back to community
        </Link>

        {/* Author info */}
        <div style={{ display: 'flex', gap: 16, marginTop: 32, marginBottom: 24 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, rgba(141, 84, 255, 0.9), rgba(88, 214, 255, 0.85))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 22,
              color: '#13081f',
              flexShrink: 0,
            }}
          >
            {post.customer.profilePictureUrl && !isAuthorAvatarBroken ? (
              <img
                src={post.customer.profilePictureUrl}
                alt={post.customer.name || 'User'}
                onError={() => setIsAuthorAvatarBroken(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <span>{getInitial(post.customer.name || post.customer.email)}</span>
            )}
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
              {post.customer.name || post.customer.email}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 14, opacity: 0.6 }}>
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

        {/* Post title and content */}
        {post.title && (
          <h1 style={{ fontSize: 32, fontWeight: 700, margin: '0 0 16px', letterSpacing: '-0.02em' }}>
            {post.title}
          </h1>
        )}

        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt={post.title || 'Post image'}
            style={{
              width: '100%',
              maxHeight: 400,
              objectFit: 'cover',
              borderRadius: 12,
              marginBottom: 24,
            }}
          />
        )}

        <p style={{ fontSize: 16, lineHeight: 1.8, margin: 0, opacity: 0.9 }}>
          {post.description}
        </p>

        {/* Comments section */}
        <div style={{ marginTop: 56 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700, margin: '0 0 24px' }}>Comments</h3>

          {session ? (
            <form onSubmit={handleAddComment} style={{ marginBottom: 32 }}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts..."
                style={{
                  width: '100%',
                  minHeight: 120,
                  background: 'rgba(26, 16, 43, 0.95)',
                  color: '#f5f2ff',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: 10,
                  padding: 16,
                  fontFamily: 'inherit',
                  fontSize: 14,
                  boxSizing: 'border-box',
                  outline: 'none',
                  resize: 'vertical',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(141, 84, 255, 0.92)'
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(141, 84, 255, 0.22)'
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.16)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              />
              {commentError && (
                <p style={{ color: '#fca5a5', fontSize: 14, marginTop: 8 }}>
                  {commentError}
                </p>
              )}
              <button
                type="submit"
                disabled={!newComment.trim() || isSubmittingComment}
                style={{
                  marginTop: 12,
                  padding: '10px 24px',
                  borderRadius: 10,
                  background:
                    newComment.trim() && !isSubmittingComment
                      ? 'linear-gradient(135deg, #8d54ff, #58d6ff)'
                      : 'rgba(255, 255, 255, 0.1)',
                  color: '#f5f2ff',
                  border: 'none',
                  fontWeight: 600,
                  cursor: newComment.trim() && !isSubmittingComment ? 'pointer' : 'not-allowed',
                  opacity: newComment.trim() && !isSubmittingComment ? 1 : 0.5,
                }}
              >
                {isSubmittingComment ? 'Posting...' : 'Post comment'}
              </button>
            </form>
          ) : (
            <div
              style={{
                borderRadius: 10,
                border: '1px solid rgba(141, 84, 255, 0.3)',
                background: 'rgba(141, 84, 255, 0.1)',
                padding: 16,
                marginBottom: 32,
                textAlign: 'center',
              }}
            >
              <p style={{ margin: 0, fontSize: 14 }}>
                <Link href="/signin" style={{ color: '#58d6ff', textDecoration: 'none', fontWeight: 600 }}>
                  Sign in
                </Link>
                {' '}to comment on this post.
              </p>
            </div>
          )}

          {/* Comments list */}
          {post.comments.length === 0 ? (
            <div style={{ opacity: 0.6, textAlign: 'center', padding: '32px 0' }}>
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {post.comments.map((comment) => (
                <div
                  key={comment.id}
                  style={{
                    borderRadius: 10,
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    padding: 16,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        background: 'linear-gradient(135deg, rgba(141, 84, 255, 0.9), rgba(88, 214, 255, 0.85))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 14,
                        color: '#13081f',
                        flexShrink: 0,
                      }}
                    >
                      {comment.customer.profilePictureUrl && !brokenCommentAvatars[comment.id] ? (
                        <img
                          src={comment.customer.profilePictureUrl}
                          alt={comment.customer.name || 'User'}
                          onError={() =>
                            setBrokenCommentAvatars((prev) => ({
                              ...prev,
                              [comment.id]: true,
                            }))
                          }
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <span>{getInitial(comment.customer.name || 'Anonymous')}</span>
                      )}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                        {comment.customer.name || 'Anonymous'}
                      </p>
                      <p style={{ margin: 0, fontSize: 12, opacity: 0.5 }}>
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
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, opacity: 0.9 }}>
                    {comment.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
