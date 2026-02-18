import Link from "next/link";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authConfig);
  return (
    <>
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="text-4xl">Home Page</h1>
        {!session ? (
          <>
            <Link
              href="/signin"
              className="mt-4 inline-block border border-white px-4 py-2">
              Sign in
            </Link>
            <Link
              href="/login"
              className="mt-4 inline-block border border-white px-4 py-2">
              Log in
            </Link>
          </>
        ) : (
          <Link
            href="/logout"
            className="mt-4 inline-block border border-white px-4 py-2">
            Log out
          </Link>
        )}
      </div>
    </>
  );
}
