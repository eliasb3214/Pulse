import { describe, expect, it, vi } from 'vitest'

vi.mock('next-auth', () => ({
  getServerSession: vi.fn(),
}))

vi.mock('@/lib/auth', () => ({
  authConfig: {},
}))

vi.mock('@/lib/prisma', () => ({
  default: {
    customer: {
      update: vi.fn(),
    },
  },
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

import { getServerSession } from 'next-auth'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { answerHandler } from '../../app/startQuiz/actions'

describe('answerHandler (server action)', () => {
  it('updates customer preferences and redirects', async () => {
    ;(getServerSession as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      user: { email: 'a@b.com' },
    })

    const prismaUpdate = (prisma as any).customer.update as ReturnType<typeof vi.fn>
    prismaUpdate.mockResolvedValue({})

    await answerHandler({
      releaseEra: 'brand_new',
      priceRange: 'free',
      genre: 'action_adventure',
      mode: 'competitive',
      trending: 'somewhat',
      publisher: 'valve',
    })

    expect(prismaUpdate).toHaveBeenCalledWith({
      where: { email: 'a@b.com' },
      data: {
        doneStartQuiz: true,
        favReleaseEra: 'brand_new',
        favPriceRange: 'free',
        favGenre: 'action_adventure',
        favMode: 'competitive',
        favTrend: 'somewhat',
        favPublisher: 'valve',
      },
    })

    expect(redirect as unknown as ReturnType<typeof vi.fn>).toHaveBeenCalledWith('/')
  })
})
