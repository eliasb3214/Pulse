'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'

type Post = {
  id: string
  title: string | null
  description: string
  imageUrl: string | null
  createdAt: Date
  customer: {
    id: string
    name: string | null
    email: string
    profilePictureUrl: string | null
  }
}

type PostsResponse = {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  posts: Post[]
}

export default function CommunityPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<Post[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const res = await fetch(`/api/posts-feed?page=${page}`)
        if (!res.ok) throw new Error('Failed to load posts')
        const data = (await res.json()) as PostsResponse
        setPosts(data.posts)
        setTotalPages(data.totalPages)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load posts')
      } finally {
        setIsLoading(false)
      }
    }
    fetchPosts()
  }, [page])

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

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {session ? (
            <>
              <Link href="/profile" style={{ textDecoration: 'none' }}>
                <button
                  type="button"
                  style={{
                    background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                    color: '#0f091d',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Profile
                </button>
              </Link>
              <Link href="/logout" style={{ textDecoration: 'none' }}>
                <button
                  type="button"
                  style={{
                    background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                    color: '#0f091d',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Logout
                </button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/signin" style={{ textDecoration: 'none' }}>
                <button
                  type="button"
                  style={{
                    background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                    color: '#0f091d',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Sign in
                </button>
              </Link>
              <Link href="/login" style={{ textDecoration: 'none' }}>
                <button
                  type="button"
                  style={{
                    background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                    color: '#0f091d',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Login
                </button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section style={{ maxWidth: 900, margin: '0 auto', padding: '56px 32px 96px' }}>
        <Link href="/" style={{ color: '#58d6ff', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
          ← Back to home
        </Link>

        <h1 style={{ fontSize: 36, fontWeight: 700, margin: '16px 0 8px', letterSpacing: '-0.02em' }}>
          Community
        </h1>
        <p style={{ margin: '0 0 32px', opacity: 0.85, fontSize: 18 }}>
          Explore posts from the community.
        </p>

        {isLoading && <div style={{ textAlign: 'center', opacity: 0.7 }}>Loading posts...</div>}

        {error && (
          <div
            style={{
              borderRadius: 10,
              border: '1px solid rgba(239, 68, 68, 0.5)',
              background: 'rgba(239, 68, 68, 0.12)',
              padding: 16,
              color: '#fca5a5',
              marginBottom: 24,
            }}
          >
            {error}
          </div>
        )}

        {!isLoading && posts.length === 0 && (
          <div
            style={{
              borderRadius: 12,
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.05)',
              padding: 32,
              textAlign: 'center',
              opacity: 0.75,
            }}
          >
            No posts yet. Be the first to share something!
          </div>
        )}

        <div style={{ display: 'grid', gap: 24 }}>
          {posts.map((post) => (
            <Link
              href={`/community/${post.id}`}
              key={post.id}
              style={{
                textDecoration: 'none',
                color: 'inherit',
                display: 'block',
              }}
            >
              <article
                style={{
                  borderRadius: 14,
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  padding: 24,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.borderColor = 'rgba(141, 84, 255, 0.5)'
                    e.currentTarget.style.background = 'rgba(141, 84, 255, 0.08)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (e.currentTarget instanceof HTMLElement) {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)'
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                  }
                }}
              >
                {/* Author info */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
                  {post.customer.profilePictureUrl && (
                    <img
                      src={post.customer.profilePictureUrl}
                      alt={post.customer.name || 'User'}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        objectFit: 'cover',
                      }}
                    />
                  )}
                  <div>
                    <p style={{ margin: 0, fontWeight: 600 }}>
                      {post.customer.name || post.customer.email}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, opacity: 0.6 }}>
                      {new Date(post.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                {/* Post title and content */}
                {post.title && (
                  <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 700 }}>
                    {post.title}
                  </h3>
                )}
                <p style={{ margin: 0, opacity: 0.85, lineHeight: 1.6 }}>
                  {post.description.slice(0, 200)}
                  {post.description.length > 200 ? '...' : ''}
                </p>

                {/* Post image */}
                {post.imageUrl && (
                  <img
                    src={post.imageUrl}
                    alt={post.title || 'Post image'}
                    style={{
                      width: '100%',
                      maxHeight: 300,
                      objectFit: 'cover',
                      borderRadius: 10,
                      marginTop: 16,
                    }}
                  />
                )}

                {/* View more link */}
                <div style={{ marginTop: 16, color: '#58d6ff', fontWeight: 600, fontSize: 14 }}>
                  View post →
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 48 }}>
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                background: page === 1 ? 'rgba(255, 255, 255, 0.1)' : 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                color: '#f5f2ff',
                border: 'none',
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                opacity: page === 1 ? 0.5 : 1,
              }}
            >
              Previous
            </button>
            <span style={{ display: 'flex', alignItems: 'center', opacity: 0.75 }}>
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                background:
                  page === totalPages ? 'rgba(255, 255, 255, 0.1)' : 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                color: '#f5f2ff',
                border: 'none',
                cursor: page === totalPages ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                opacity: page === totalPages ? 0.5 : 1,
              }}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
