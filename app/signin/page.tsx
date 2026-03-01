import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import SignInPage from "./signin";
import prisma from "@/lib/prisma";

/**
 * Sign-in route wrapper that redirects authenticated users.
 */
export default async function Page() {
  const session = await getServerSession(authConfig);
  if (!session) return <SignInPage />;

  const email = session.user?.email;
  if (!email) redirect("/");

  const customer = await prisma.customer.findFirst({
    where: { email },
    select: { doneStartQuiz: true },
  });

  if (!customer?.doneStartQuiz)
    redirect("/startQuiz");

  redirect("/");
}