// @vitest-environment happy-dom

import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

vi.mock('../../app/startQuiz/actions', () => {
  return {
    answerHandler: vi.fn(),
  }
})

import { answerHandler } from '../../app/startQuiz/actions'
import StartQuizClient from '../../app/startQuiz/StartQuizClient'

describe('StartQuizClient', () => {
  it('disables Submit until all questions answered', async () => {
    const user = userEvent.setup()

    render(<StartQuizClient />)

    const submit = screen.getByRole('button', { name: /submit/i }) as HTMLButtonElement
    expect(submit.disabled).toBe(true)

    // Answer a few questions, should still be disabled
    await user.click(screen.getByLabelText(/brand new/i))
    await user.click(screen.getByLabelText(/free-to-play/i))
    await user.click(screen.getByLabelText(/action \/ adventure/i))

    expect(submit.disabled).toBe(true)
  })

  it('enables Submit when complete and calls answerHandler with answers', async () => {
    const user = userEvent.setup()

    render(<StartQuizClient />)

    // Select one option per question
    await user.click(screen.getByLabelText(/brand new/i))
    await user.click(screen.getByLabelText(/free-to-play/i))
    await user.click(screen.getByLabelText(/action \/ adventure/i))
    await user.click(screen.getByLabelText(/competitive multiplayer/i))
    await user.click(screen.getByLabelText(/somewhat important/i))
    await user.click(screen.getByLabelText(/^valve$/i))

    const submit = screen.getByRole('button', { name: /submit/i }) as HTMLButtonElement
    expect(submit.disabled).toBe(false)

    await user.click(submit)

    expect(answerHandler).toHaveBeenCalledTimes(1)
    expect(answerHandler).toHaveBeenCalledWith({
      releaseEra: 'brand_new',
      priceRange: 'free',
      genre: 'action_adventure',
      mode: 'competitive',
      trending: 'somewhat',
      publisher: 'valve',
    })
  })
})
