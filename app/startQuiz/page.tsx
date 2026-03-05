import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import prisma from '@/lib/prisma'
import Link from "next/link";
import NavBar from "../components/NavBar"
import StartQuizClient from "./StartQuizClient";
import { uploadBlob } from "@/lib/blob";

export default async function Page() {

  const session = await getServerSession(authConfig)

  const email = session?.user?.email
  let customer: { doneStartQuiz: boolean | null } | null = null
  if (email) {
    customer = await prisma.customer.findFirst({
        where: { email },
        select: { doneStartQuiz: true },
    });

    const existing = await prisma.customer.findFirst({
        where: { email },
        select: { id: true, profilePictureUrl: true },
    })

    if (!existing) {
        let blobUrl: string | null = null
        let profilePictureMime: string | null = null
        const name = session.user?.name?.trim() || email.split('@')[0] || 'User'
        const imgUrl = session.user?.image ?? null
        if (imgUrl) {
        const res = await fetch(imgUrl)
        if (res.ok) {
            const buffer = Buffer.from(await res.arrayBuffer())
            const contentType = res.headers.get("content-type") ?? "image/jpeg"
            const safeEmail = email.replace(/[^a-zA-Z0-9._-]/g, "_")
            const extension = contentType === "image/jpeg"
            ? "jpg"
            : contentType === "image/png"
                ? "png"
                : contentType === "image/webp"
                ? "webp"
                : "bin"
            const blobName = `customers/google/${safeEmail}-${Date.now()}.${extension}`
            blobUrl = await uploadBlob(buffer, blobName, contentType)
            profilePictureMime = contentType
        }
        }
        
        await prisma.customer.create({
        data: {
            email,
            name,
            profilePictureMime,
            profilePictureUrl: blobUrl,
        },
        })
    } else {
        const currentUrl = existing.profilePictureUrl
        const hasAzureBlobUrl =
        typeof currentUrl === 'string' &&
        currentUrl.includes('.blob.core.windows.net/')

        const imgUrl = session.user?.image ?? null
        if (!hasAzureBlobUrl && imgUrl) {
            const res = await fetch(imgUrl)
            if (res.ok) {
                const buffer = Buffer.from(await res.arrayBuffer())
                const contentType = res.headers.get('content-type') ?? 'image/jpeg'
                const safeEmail = email.replace(/[^a-zA-Z0-9._-]/g, '_')
                const extension = contentType === 'image/jpeg'
                ? 'jpg'
                : contentType === 'image/png'
                    ? 'png'
                    : contentType === 'image/webp'
                    ? 'webp'
                    : 'bin'
                const blobName = `customers/google/${safeEmail}-${Date.now()}.${extension}`
                const blobUrl = await uploadBlob(buffer, blobName, contentType)

                await prisma.customer.update({
                    where: { id: existing.id },
                    data: {
                        profilePictureUrl: blobUrl,
                        profilePictureMime: contentType,
                    },
                })
            }
        }
    }
}
  
  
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