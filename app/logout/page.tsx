"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";

export default function LogoutPage() {
  useEffect(() => {
    // Triggers NextAuth sign-out flow (handles CSRF internally)
    // and returns the user to the home page.
    void signOut({ callbackUrl: "/" });
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-lg">Signing you out…</p>
    </main>
  );
}
