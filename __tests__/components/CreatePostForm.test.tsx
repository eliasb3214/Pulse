// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import CreatePostForm from '@/app/components/CreatePostForm'

const refreshMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    refresh: refreshMock,
  }),
}))

function createFetchResponse(payload: unknown, ok = true) {
  return {
    ok,
    json: async () => payload,
  } as Response
}

describe('CreatePostForm', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    refreshMock.mockReset()
  })

  it('requires description before submit', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.spyOn(global, 'fetch')

    render(<CreatePostForm customerId="customer-1" />)

    await user.click(screen.getByRole('button', { name: 'Create post' }))

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('submits post and calls success callbacks', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()
    const fetchMock = vi.spyOn(global, 'fetch').mockResolvedValue(createFetchResponse({ id: 'post-1' }))

    render(<CreatePostForm customerId="customer-1" onSuccess={onSuccess} />)

    await user.type(screen.getByLabelText('Title (optional)'), 'Launch day impressions')
    await user.type(screen.getByLabelText('Description *'), 'Loved the gameplay loop so far')
    await user.click(screen.getByRole('button', { name: 'Create post' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/posts',
      expect.objectContaining({
        method: 'POST',
        body: expect.any(FormData),
      })
    )
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(refreshMock).toHaveBeenCalledTimes(1)

    const descriptionField = screen.getByLabelText('Description *') as HTMLTextAreaElement
    expect(descriptionField.value).toBe('')
  })
})
