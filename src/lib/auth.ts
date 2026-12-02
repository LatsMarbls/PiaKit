import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { getDb, getEnv } from "@/db";
import * as authSchema from "@/db/auth-schema";
import { resetPasswordEmail, sendEmail } from "@/lib/email";

function buildAuth() {
  const db = getDb();
  const env = getEnv();
  const baseURL =
    env.BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const secret =
    env.BETTER_AUTH_SECRET ??
    process.env.BETTER_AUTH_SECRET ??
    "dev-only-secret-change-me-in-dev-vars";

  return betterAuth({
    appName: "LatsMarbls",
    baseURL,
    secret,
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema: authSchema,
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      sendResetPassword: async ({ user, url }) => {
        await sendEmail({
          to: user.email,
          subject: "Reset your LatsMarbls password",
          html: resetPasswordEmail(url),
          apiKey: env.RESEND_API_KEY,
          from: env.RESEND_FROM,
        });
      },
    },
    user: {
      additionalFields: {
        roleId: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    plugins: [twoFactor({ issuer: "LatsMarbls" }), nextCookies()],
  });
}

let cached: ReturnType<typeof buildAuth> | null = null;

export function getAuth() {
  if (!cached) cached = buildAuth();
  return cached;
}

export type Auth = ReturnType<typeof getAuth>;
