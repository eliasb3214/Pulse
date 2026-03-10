// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'

import CommunityPage from '@/app/community/page'

const useSessionMock = vi.fn()

vi.mock('next-auth/react', () => ({
  useSession: () => useSessionMock(),
}))

function createFetchResponse(payload: unknown, ok = true) {
  return {
    ok,
    json: async () => payload,
  } as Response
}

const samplePost = {
  id: 'post-1',
  title: 'My first post',
  description: 'This is a post description',
  imageUrl: null,
  createdAt: '2026-03-06T12:00:00.000Z',
  customer: {
    id: 'customer-1',
    name: 'Elias',
    email: 'elias@example.com',
    profilePictureUrl: null,
  },
}

describe('CommunityPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    useSessionMock.mockReturnValue({ data: null })
  })

  it('renders post hint and loads posts feed', async () => {
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue(
      createFetchResponse({
        page: 1,
        limit: 10,
        totalCount: 1,
        totalPages: 1,
        posts: [samplePost],
      })
    )

    render(<CommunityPage />)

    expect(screen.getByText(/Want to create a post\? Use your/i)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Profile page' })).toBeTruthy()

    await waitFor(() => expect(screen.getByText('My first post')).toBeTruthy())

    expect(fetchMock).toHaveBeenCalledWith('/api/posts-feed?page=1')
    expect(screen.getByText('View post →')).toBeTruthy()
  })

  it('shows empty state when there are no posts', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValue(
      createFetchResponse({
        page: 1,
        limit: 10,
        totalCount: 0,
        totalPages: 1,
        posts: [],
      })
    )

    render(<CommunityPage />)

    await waitFor(() =>
      expect(screen.getByText('No posts yet. Be the first to share something!')).toBeTruthy()
    )
  })

  it('renders authenticated nav actions for signed-in users', async () => {
    useSessionMock.mockReturnValue({ data: { user: { name: 'Elias' } } })
    vi.spyOn(global, 'fetch').mockResolvedValue(
      createFetchResponse({
        page: 1,
        limit: 10,
        totalCount: 0,
        totalPages: 1,
        posts: [],
      })
    )

    render(<CommunityPage />)

    await waitFor(() => expect(screen.getByRole('button', { name: 'Profile' })).toBeTruthy())
    expect(screen.getByRole('button', { name: 'Logout' })).toBeTruthy()
  })
})
