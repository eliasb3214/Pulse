import NextAuth from "next-auth";

import { authConfig } from "@/lib/auth";

const handler = NextAuth(authConfig);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export { handler as GET, handler as POST };
