import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import type { D1Database, R2Bucket } from "@cloudflare/workers-types";
import * as schema from "./schema";

export type AppEnv = {
  DB: D1Database;
  AVATARS: R2Bucket;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
};

export function getEnv() {
  return getCloudflareContext().env as unknown as AppEnv;
}

export function getDb() {
  return drizzle(getEnv().DB, { schema });
}

export type AppDb = ReturnType<typeof getDb>;
