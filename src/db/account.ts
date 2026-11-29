import { createHash, randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { UserError } from "../lib/action.ts";
import { env } from "../lib/env.ts";
import { settings } from "./schema.ts";
import { saveSetting, setting } from "./settings.ts";

type Database = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export const CODE_MINUTES = 10; // BR-51

/** BR-50: what the admin chose in the settings, else the value of the environment. */
export const adminEmail = async (database: Database) =>
  (await setting(database, "admin_email")) ?? env("ADMIN_EMAIL");

export const adminPasswordHash = async (database: Database) =>
  (await setting(database, "admin_password_hash")) ?? env("ADMIN_PASSWORD_HASH");

export const whatsappNumber = async (database: Database) =>
  (await setting(database, "whatsapp_number")) ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

const digest = (code: string) => createHash("sha256").update(code).digest("hex");

/** The e-mail change waiting for its code, null once expired. */
export async function pendingEmail(database: Database, now = Date.now()) {
  const value = await setting(database, "email_change");
  if (!value) return null;
  const pending = JSON.parse(value) as { email: string; code: string; expires: number };
  return pending.expires > now ? pending : null;
}

/** BR-51: returns the code to send to the current address; a new request replaces the last one. */
export async function requestEmailChange(database: Database, email: string, now = Date.now()) {
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  const pending = { email, code: digest(code), expires: now + CODE_MINUTES * 60_000 };
  await saveSetting(database, "email_change", JSON.stringify(pending));
  return code;
}

/** BR-51: the caller limits the number of tries. */
export async function confirmEmailChange(database: Database, code: string, now = Date.now()) {
  const pending = await pendingEmail(database, now);
  if (pending?.code !== digest(code)) throw new UserError("Code incorrect ou expiré.");
  await saveSetting(database, "admin_email", pending.email);
  await database.delete(settings).where(eq(settings.key, "email_change"));
}
