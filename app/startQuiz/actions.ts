'use server'

import { getServerSession } from 'next-auth'
import { authConfig } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { redirect } from "next/navigation";


export async function answerHandler(answers: Record<string, string>) {
  const session = await getServerSession(authConfig)
  const email = session?.user?.email

  if (!email) return

  await prisma.customer.update({
    where: { email },
    data: {
      doneStartQuiz: true,
      favReleaseEra: answers.releaseEra,
      favPriceRange: answers.priceRange,
      favGenre: answers.genre,
      favMode: answers.mode,
      favTrend: answers.trending,
      favPublisher: answers.publisher,
    },
  })
  redirect('/');
}
