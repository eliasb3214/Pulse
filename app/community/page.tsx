'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import styles from './styles.module.css'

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
  const [brokenAuthorAvatars, setBrokenAuthorAvatars] = useState<Record<string, boolean>>({})
  const [brokenPostImages, setBrokenPostImages] = useState<Record<string, boolean>>({})

  const getInitial = (value: string | null | undefined) =>
    value?.trim().charAt(0).toUpperCase() || 'U'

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
        setBrokenAuthorAvatars({})
        setBrokenPostImages({})
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load posts')
      } finally {
        setIsLoading(false)
      }
    }
    fetchPosts()
  }, [page])

  return (
    <main className={styles.communityMain}>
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
          {session ? (
            <>
              <Link href="/profile" style={{ textDecoration: 'none' }}>
                <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Profile</button>
              </Link>
              <Link href="/logout" style={{ textDecoration: 'none' }}>
                <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Logout</button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/signin" style={{ textDecoration: 'none' }}>
                <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Sign up</button>
              </Link>
              <Link href="/login" style={{ textDecoration: 'none' }}>
                <button type="button" className={`${styles.primaryButton} nav-btn-interactive nav-btn-solid`}>Login</button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className={styles.sectionWrapper}>
        <Link href="/" className={styles.backLink}>
           ← Back to home
         </Link>

        <h1 className={styles.title}>
           Community
         </h1>
        <p className={styles.subtitle}>
           Explore posts from the community.
         </p>
        <p className={styles.postHint}>
          Want to create a post? Use your{' '}
          <Link href="/profile" className={styles.postHintLink}>
            Profile page
          </Link>
          .
        </p>

        {isLoading && <div className={styles.loading}>Loading posts...</div>}

        {error && <div className={styles.errorBox}>{error}</div>}

        {!isLoading && posts.length === 0 && <div className={styles.emptyBox}>No posts yet. Be the first to share something!</div>}

        <div className={styles.postsGrid}>
          {posts.map((post) => (
            <Link href={`/community/${post.id}`} key={post.id} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
              <article className={styles.postCard}>
                {/* Author info */}
                <div className={styles.authorInfo}>
                  <div className={styles.avatarShell}>
                    {post.customer.profilePictureUrl && !brokenAuthorAvatars[post.id] ? (
                      <img
                        src={post.customer.profilePictureUrl}
                        alt={post.customer.name || 'User'}
                        className={styles.avatar}
                        onError={() =>
                          setBrokenAuthorAvatars((prev) => ({
                            ...prev,
                            [post.id]: true,
                          }))
                        }
                      />
                    ) : (
                      <span className={styles.avatarInitial}>
                        {getInitial(post.customer.name || post.customer.email)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 600 }}>{post.customer.name || post.customer.email}</p>
                    <p style={{ margin: 0, fontSize: 12, opacity: 0.6 }}>
                      {new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                {/* Post title and content */}
                {post.title && <h3 className={styles.postTitle}>{post.title}</h3>}
                <p className={styles.postDesc}>{post.description.slice(0, 200)}{post.description.length > 200 ? '...' : ''}</p>

                {/* Post image */}
                {post.imageUrl && !brokenPostImages[post.id] && (
                  <img
                    src={post.imageUrl}
                    alt={post.title || 'Post image'}
                    className={styles.postImage}
                    onError={() =>
                      setBrokenPostImages((prev) => ({
                        ...prev,
                        [post.id]: true,
                      }))
                    }
                  />
                )}
                {post.imageUrl && brokenPostImages[post.id] && (
                  <div className={styles.postImageFallback}>Image unavailable</div>
                )}

                {/* View more link */}
                <div className={styles.viewMore}>View post →</div>
              </article>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className={`${styles.pageButton} ${page === 1 ? styles.pageButtonDisabled : ''}`}>Previous</button>
            <span style={{ display: 'flex', alignItems: 'center', opacity: 0.75 }}>Page {page} of {totalPages}</span>
            <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className={`${styles.pageButton} ${page === totalPages ? styles.pageButtonDisabled : ''}`}>Next</button>
          </div>
        )}
      </section>
    </main>
  )
}
