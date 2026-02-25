import { authConfig } from "@/lib/auth";
import NextAuth from "next-auth/next";

/**
 * NextAuth handler for legacy routes or compatibility.
 */
const handler = NextAuth(authConfig);

export { handler as GET, handler as POST };