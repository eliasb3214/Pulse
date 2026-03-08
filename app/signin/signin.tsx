"use client";
import { GoogleSignInButton } from "../components/authButtons";
import NavBar from "../components/NavBar";

/**
 * Client sign-in screen with Google OAuth entry point.
 */
export default function SignInPage() {
  return (
    <>
      <NavBar session={false} currentPage="/signin" />
      <main
        style={{
          minHeight: '30vh',
          background:
            'radial-gradient(1200px 600px at 20% -10%, rgba(141, 84, 255, 0.25), transparent), #1b102c',
          color: '#f5f2ff',
          display: 'grid',
          placeItems: 'center',
          padding: '32px',
        }}
      >
        <section
          style={{
            width: '100%',
            maxWidth: 520,
            borderRadius: 18,
            border: '1px solid rgba(255, 255, 255, 0.12)',
            background: 'rgba(255, 255, 255, 0.04)',
            padding: '28px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.35)',
            backdropFilter: 'blur(6px)',
          }}
          aria-label="Sign in"
        >
          <div style={{ display: 'grid', gap: 10, marginBottom: 18 }}>
            <div
              aria-hidden="true"
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #8d54ff, #58d6ff)',
                boxShadow: '0 10px 24px rgba(141, 84, 255, 0.35)',
              }}
            />
            <h1 style={{ margin: 0, fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em' }}>
              Sign In
            </h1>
            <p style={{ margin: 0, opacity: 0.82, lineHeight: 1.5 }}>
              Continue with Google to start discovering games and get personalized recommendations.
            </p>
          </div>

          <div
            style={{
              borderRadius: 14,
              border: '1px solid rgba(255, 255, 255, 0.10)',
              background: 'rgba(255, 255, 255, 0.03)',
              padding: 16,
              display: 'grid',
              gap: 10,
              justifyItems: 'stretch',
            }}
          >
            <GoogleSignInButton />
            <p style={{ margin: 0, fontSize: 12, opacity: 0.7 }}>
              By signing in, you agree to continue using Pulse.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}