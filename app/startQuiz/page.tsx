import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import prisma from '@/lib/prisma'
import Link from "next/link";
import NavBar from "../components/NavBar"
import StartQuizClient from "./StartQuizClient";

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
        ) : customer?.doneStartQuiz ? (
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
                <StartQuizClient />
            </>
        )}
    </>
    );
}
/** 
Question 1 : Which release era do you mostly want to play?
Brand new (last 1–3 years)
Modern (last 4–8 years)
Classics (9–15 years ago)
Retro/older (16+ years)

QUestion 2 : What price range are you most comfortable with?
Free‑to‑play
Under $10
$10–$30
$30–$60
Any price is fine

QUeston 3 : Pick the genres you’re most interested in right now (choose one for MC, or convert to multi-select later):
Action / Adventure
RPG
Strategy
Simulation


Question 4 : Do you prefer single-player or multiplayer?
Single-player
Co-op
Competitive multiplayer
Any

Question 5 : How important is “latest and trending” to you?
Very important
Somewhat important
Not important
I actively prefer older games

Question 6 : Is there a publisher in this list that interests you?
- Ubisoft
- Rockstar Games
- Valve
- Electronic Arts
- I dont know any of them



*/