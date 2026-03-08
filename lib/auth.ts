import { NextAuthOptions, User, getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

import prisma from "./prisma";

export const authConfig: NextAuthOptions = {
  // Required in production (prevents [next-auth][error][NO_SECRET])
  secret: process.env.NEXTAUTH_SECRET,

  providers: [
    // CredentialsProvider({
    //   name: "Sign in",
    //   credentials: {
    //     email: {
    //       label: "Email",
    //       type: "email",
    //       placeholder: "example@example.com",
    //     },
    //     password: { label: "Password", type: "password" },
    //   },
    //   async authorize(credentials) {
    //     if (!credentials || !credentials.email || !credentials.password)
    //       return null;

    //     const dbUser = await prisma.customer.findFirst({
    //       where: { email: credentials.email },
    //     });

    //     if (dbUser && dbUser.password === credentials.password) {
    //       const { password, ...dbUserWithoutPassword } = dbUser;
    //       return dbUserWithoutPassword as User;
    //     }

    //     return null;
    //   },
    // }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        //session.user.id = token.id as string;
      }
      return session;
    },
  },
};

export async function loginIsRequiredServer() {
  const session = await getServerSession(authConfig);
  if (!session) return redirect("/signin");
}