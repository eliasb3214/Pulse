import Link from 'next/link'
import { redirect } from "next/navigation";
import { getServerSession } from 'next-auth'
import { authConfig } from '@/lib/auth'
import type { CSSProperties } from 'react'
import prisma from '@/lib/prisma'
import { uploadBlob } from "@/lib/blob";

/**
 * Marketing landing page with session-aware navigation.
 */
export default async function Home() {
  const session = await getServerSession(authConfig)

  const email = session?.user?.email
  if (email) {
    const customer = await prisma.customer.findFirst({
    where: { email },
    select: { doneStartQuiz: true },
  });

  if (!customer?.doneStartQuiz)
    redirect("/startQuiz");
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
      }}
    >
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 32px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(6px)',
        }}
        aria-label="Primary"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            aria-hidden="true"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background:
                'linear-gradient(135deg, rgba(141, 84, 255, 1), rgba(88, 214, 255, 1))',
              boxShadow: '0 8px 20px rgba(141, 84, 255, 0.35)',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 12, letterSpacing: '0.16em', opacity: 0.7 }}>FORGE</span>
            <span style={{ fontSize: 18, fontWeight: 700 }}>Pulse</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          
          {!session ? (
            <>
              <Link href="/signin" style={linkResetStyle}>
                <button type="button" style={solidButtonStyle}>
                  Sign In
                </button>
              </Link>
              <Link href="/login" style={linkResetStyle}>
                <button type="button" style={solidButtonStyle}>
                  Login
                </button>
              </Link>
            </>
          ) : (
            <>
              <h3>Hi {session.user?.name?.split(" ")[0]}</h3>
              <Link href="/profile" style={linkResetStyle}>
                <button type="button" style={solidButtonStyle}>
                  Profile
                </button>
              </Link>
              <Link href="/logout" style={linkResetStyle}>
                <button type="button" style={solidButtonStyle}>
                  Logout
                </button>
              </Link>
            </>
          )}
        </div>
      </nav>

      <section
        style={{
          display: 'grid',
          gap: 32,
          padding: '96px 32px',
          maxWidth: 1200,
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'grid', gap: 20 }}>
          <p style={{ letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.7, margin: 0 }}>
            Steam-like discovery, reimagined
          </p>
          <h1 style={{ fontSize: 56, margin: 0, lineHeight: 1.1 }}>
            Pulse helps you discover the next game you love.
          </h1>
          <p style={{ fontSize: 20, maxWidth: 760, opacity: 0.85, margin: '0 auto' }}>
            Explore a massive catalogue, take quick quizzes, and get personalized recommendations tailored to your play style.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
          <Link href="/catalogue" style={linkResetStyle}>
            <button type="button" style={primaryButtonStyle}>
              Browse Catalogue
            </button>
          </Link>
          {session ? (
            <Link href="/profile" style={linkResetStyle}>
              <button type="button" style={ghostButtonStyle}>
                Profile
              </button>
            </Link>
          ) : (
            <Link href="/signin" style={linkResetStyle}>
              <button type="button" style={ghostButtonStyle}>
                Get Started
              </button>
            </Link>
          )}
        </div>

        <div style={{ marginTop: 64, display: 'grid', gap: 40 }}>
          <h2 style={{ fontSize: 32, margin: 0 }}>Features</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            <FeatureCard
              title="Massive Catalogue"
              description="Browse over 120,000 games with powerful search, filters, and sorting options."
            />
            <FeatureCard
              title="Smart Recommendations"
              description="Get personalized game suggestions based on your preferences and play style."
            />
            <Link href="/quiz" style={{ ...linkResetStyle, display: 'block', cursor: 'pointer', color: 'inherit' }}>
              <FeatureCard
                title="Quick Quizzes"
                description="Take fun quizzes to discover games you never knew you'd love."
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

/**
 * Reusable feature tile used on the landing page.
 */
function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div
      style={{
        borderRadius: 14,
        border: '1px solid rgba(255, 255, 255, 0.12)',
        background: 'rgba(255, 255, 255, 0.05)',
        padding: 32,
        display: 'grid',
        gap: 12,
        textAlign: 'left',
      }}
    >
      <h3 style={{ margin: 0, fontSize: 20 }}>{title}</h3>
      <p style={{ margin: 0, opacity: 0.85, lineHeight: 1.6 }}>{description}</p>
    </div>
  )
}

const linkResetStyle: CSSProperties = {
  textDecoration: 'none',
}

const solidButtonStyle: CSSProperties = {
  background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
  color: '#0f091d',
  border: 'none',
  padding: '10px 20px',
  borderRadius: 10,
  fontWeight: 600,
  cursor: 'pointer',
  boxShadow: '0 10px 22px rgba(88, 214, 255, 0.25)',
  fontSize: 15,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
}

const primaryButtonStyle: CSSProperties = {
  background: '#f5f2ff',
  color: '#1b102c',
  border: 'none',
  padding: '14px 28px',
  borderRadius: 12,
  fontWeight: 700,
  cursor: 'pointer',
  fontSize: 16,
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
}

const ghostButtonStyle: CSSProperties = {
  background: 'rgba(255, 255, 255, 0.08)',
  color: '#f5f2ff',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  padding: '14px 28px',
  borderRadius: 12,
  cursor: 'pointer',
  fontSize: 16,
  transition: 'transform 0.2s ease, border-color 0.2s ease, background 0.2s ease',
}
