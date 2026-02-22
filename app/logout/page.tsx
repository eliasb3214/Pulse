"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";

/**
 * Immediately signs the user out and redirects to home.
 */
export default function LogoutPage() {
  useEffect(() => {
    void signOut({ callbackUrl: "/" });
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-lg">Signing you out…</p>
    </main>
  );
}
