import Link from "next/link";

export default function Home() {
  return (
    <>
    <div className="flex min-h-screen items-center justify-center">
      <h1 className="text-4xl">Home Page</h1>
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
    </div>
    </>
  );
}
