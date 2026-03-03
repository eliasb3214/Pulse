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
        <main
            style={{
                minHeight: '100vh',
                background:
                    'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
                color: '#f5f2ff',
            }}
        >
            <NavBar session={session !== null} currentPage="/startQuiz" />

            <section
                style={{
                    maxWidth: 820,
                    margin: '0 auto',
                    padding: '40px 32px 96px',
                    display: 'grid',
                    gap: 16,
                }}
            >
                <div
                    style={{
                        borderRadius: 16,
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        background: 'rgba(255, 255, 255, 0.04)',
                        padding: 20,
                    }}
                >
                    <h1 style={{ fontSize: 34, margin: 0, letterSpacing: '-0.02em' }}>Start Quiz</h1>

                    {!session ? (
                        <>
                            <p style={{ opacity: 0.85, fontSize: 16, margin: '10px 0 0' }}>
                                Sign in to start the Quiz.
                            </p>
                            <Link href="/signin" style={{ display: 'inline-block', marginTop: 16 }}>
                                <span style={{ color: '#58d6ff', fontWeight: 700 }}>Sign in →</span>
                            </Link>
                        </>
                    ) : customer?.doneStartQuiz ? (
                        <>
                            <p style={{ opacity: 0.85, fontSize: 16, margin: '10px 0 0' }}>
                                You have already completed the Start Quiz.
                            </p>
                            <Link href="/" style={{ display: 'inline-block', marginTop: 16 }}>
                                <span style={{ color: '#58d6ff', fontWeight: 700 }}>Home →</span>
                            </Link>
                        </>
                    ) : (
                        <>
                            <h2 style={{ fontSize: 22, margin: '14px 0 0', fontWeight: 700 }}>
                                Welcome {session?.user?.name?.split(' ')[0]}!
                            </h2>
                            <p style={{ opacity: 0.85, fontSize: 15, margin: '8px 0 0', lineHeight: 1.5 }}>
                                As a new user, we’d like to know your preferences so we can offer you the best recommendation experience.
                            </p>
                        </>
                    )}
                </div>

                {session && !customer?.doneStartQuiz ? <StartQuizClient /> : null}
            </section>
        </main>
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