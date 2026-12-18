import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { prisma, isDatabaseConfigured } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  secret: process.env.BETTER_AUTH_SECRET ?? "dev-only-secret-change-in-production-env-32chars",
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  advanced: {
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  },
});

export interface CurrentSessionUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
}

export async function getServerSessionUser(): Promise<CurrentSessionUser | null> {
  // Always access request headers first so Next.js marks session-gated routes as dynamic
  const reqHeaders = await headers();

  if (!isDatabaseConfigured()) {
    return null;
  }

  try {
    const session = await auth.api.getSession({
      headers: reqHeaders,
    });

    if (!session?.user) {
      return null;
    }

    const role = (session.user as { role?: string }).role === "admin" ? "admin" : "user";
    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role,
    };
  } catch {
    return null;
  }
}
