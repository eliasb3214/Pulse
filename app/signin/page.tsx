import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authConfig } from "@/lib/auth";
import SignInPage from "./signin";

export default async function Page() {
  const session = await getServerSession(authConfig);
  console.log(session)
  if (session) redirect("/");

  return <SignInPage />;
}