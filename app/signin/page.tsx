import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import SignInPage from "./signin";

/**
 * Sign-in route wrapper that redirects authenticated users.
 */
export default async function Page() {
  const session = await getServerSession(authConfig);
  if (session) redirect("/");

  return <SignInPage />;
}