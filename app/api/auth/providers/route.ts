import { authConfig } from "@/lib/auth";

/**
 * GET - Returns NextAuth provider metadata and callback URLs.
 */
export async function GET() {
  const providers = authConfig.providers.reduce(
    (acc, provider) => {
      acc[provider.id] = {
        id: provider.id,
        name: provider.name,
        type: provider.type,
        signinUrl: `${process.env.NEXTAUTH_URL}/api/auth/signin/${provider.id}`,
        callbackUrl: `${process.env.NEXTAUTH_URL}/api/auth/callback/${provider.id}`,
      };
      return acc;
    },
    {} as Record<string, any>
  );

  return Response.json(providers);
}