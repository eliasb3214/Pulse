import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import prisma from '@/lib/prisma'
import Link from "next/link";



export default async function Page() {
  const session = await getServerSession(authConfig);

  if (!session) {
    return (
    <>
      <h1 style={{ fontSize: 32, marginBottom: 16 }}>Start Quiz</h1>
          <p style={{ opacity: 0.85, fontSize: 18 }}>
            Customer not found. Sign in to start the Quiz.
          </p>
      <Link href="/signin" style={{ display: 'inline-block', marginTop: 24 }}>
        <span style={{ color: '#58d6ff', fontWeight: 600 }}>Sign in →</span>
      </Link>
      </>
    );
  }

  const email = session?.user?.email;

  const customer = await prisma.customer.findFirst({
    where: { email },
    select: { doneStartQuiz: true },
  });

  
  if (!customer.doneStartQuiz) {
    return (
      <Link href="/signin" style={{ display: 'inline-block', marginTop: 24 }}>
        <span style={{ color: '#58d6ff', fontWeight: 600 }}>Sign gggin →</span>
      </Link>
    );
  }

}