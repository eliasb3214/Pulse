// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import PostDetailPage from '@/app/community/[id]/page'

const useSessionMock = vi.fn()
const useParamsMock = vi.fn()

vi.mock('next-auth/react', () => ({
  useSession: () => useSessionMock(),
}))

vi.mock('next/navigation', () => ({
  useParams: () => useParamsMock(),
}))

function createFetchResponse(payload: unknown, ok = true) {
  return {
    ok,
    json: async () => payload,
  } as Response
}

const basePost = {
  id: 'post-1',
  title: 'Great post',
  description: 'Post body text',
  imageUrl: null,
  createdAt: '2026-03-06T10:00:00.000Z',
  customerId: 'customer-1',
  customer: {
    id: 'customer-1',
    name: 'Elias',
    email: 'elias@example.com',
    profilePictureUrl: null,
  },
  comments: [],
}

describe('PostDetailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    useParamsMock.mockReturnValue({ id: 'post-1' })
    useSessionMock.mockReturnValue({ data: null })
  })

  it('loads and renders post details for guests', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue(createFetchResponse(basePost))

    render(<PostDetailPage />)

    await waitFor(() => expect(screen.getByText('Great post')).toBeTruthy())

    expect(fetchMock).toHaveBeenCalledWith('/api/posts/post-1')
    expect(screen.getByText(/to comment on this post\./i)).toBeTruthy()
    expect(screen.getByText('No comments yet. Be the first to comment!')).toBeTruthy()
  })

  it('posts a comment for signed-in users and prepends it to comments', async () => {
    const user = userEvent.setup()
    useSessionMock.mockReturnValue({ data: { user: { name: 'Elias' } } })

    vi.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url

      if (url === '/api/posts/post-1' && !init) {
        return createFetchResponse(basePost)
      }

      if (url === '/api/posts/post-1/comments' && init?.method === 'POST') {
        return createFetchResponse({
          id: 'comment-1',
          comment: 'Amazing write-up',
          createdAt: '2026-03-06T10:20:00.000Z',
          customer: {
            id: 'customer-2',
            name: 'Reader',
            profilePictureUrl: null,
          },
        })
      }

      return createFetchResponse({}, false)
    })

    render(<PostDetailPage />)

    await waitFor(() => expect(screen.getByText('Great post')).toBeTruthy())

    await user.type(screen.getByPlaceholderText('Share your thoughts...'), 'Amazing write-up')
    await user.click(screen.getByRole('button', { name: 'Post comment' }))

    await waitFor(() => expect(screen.getByText('Amazing write-up')).toBeTruthy())

    const textarea = screen.getByPlaceholderText('Share your thoughts...') as HTMLTextAreaElement
    expect(textarea.value).toBe('')
  })

  it('shows not found state when post fetch fails', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(createFetchResponse({}, false))

    render(<PostDetailPage />)

    await waitFor(() => expect(screen.getByText('Post not found')).toBeTruthy())
    expect(screen.getByRole('link', { name: /Back to community/i })).toBeTruthy()
  })
})
