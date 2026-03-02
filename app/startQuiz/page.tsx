import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import prisma from '@/lib/prisma'
import Link from "next/link";
import NavBar from "../components/NavBar"

export default async function Page() {
  const session = await getServerSession(authConfig);

  const email = session?.user?.email;

    const customer = await prisma.customer.findFirst({
        where: { email },
        select: { doneStartQuiz: true },
    });
  
    return (
    <>
        <NavBar session={session !== null} currentPage="/startQuiz"/>
        <h1 style={{ fontSize: 32, marginBottom: 16 }}>Start Quiz</h1>
        { !session ? (
        <>
            <p style={{ opacity: 0.85, fontSize: 18 }}>
                Sign in to start the Quiz.
            </p>
            <Link href="/signin" style={{ display: 'inline-block', marginTop: 24 }}>
                <span style={{ color: '#58d6ff', fontWeight: 600 }}>Sign in →</span>
            </Link>
        </>
        ) : customer.doneStartQuiz ? (
            <>
            <p style={{ opacity: 0.85, fontSize: 18 }}>
                You have already completed the Start Quiz.
            </p>
            <Link href="/" style={{ display: 'inline-block', marginTop: 24 }}>
                <span style={{ color: '#58d6ff', fontWeight: 600 }}>Home →</span>
            </Link>
            </>
        ) : (
            <>
                
            </>
        )}
    </>
    );
}