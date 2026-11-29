import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { settings } from "./schema.ts";

type Database = PgDatabase<PgQueryResultHKT, Record<string, unknown>>;

export const HOME_TITLE = "Acheter un compte Clash of Clans";

/** F19: title and bio of the home page; the default title while the admin has not chosen one. */
export async function homeText(database: Database) {
  const rows = await database.select().from(settings);
  const values = new Map(rows.map((row) => [row.key, row.value]));
  return { title: values.get("home_title") || HOME_TITLE, bio: values.get("home_bio") ?? "" };
}

export async function saveSetting(database: Database, key: string, value: string) {
  await database
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function setting(database: Database, key: string) {
  const [row] = await database.select().from(settings).where(eq(settings.key, key));
  return row?.value ?? null;
}

export async function saveHomeText(database: Database, text: { title: string; bio: string }) {
  await saveSetting(database, "home_title", text.title);
  await saveSetting(database, "home_bio", text.bio);
}

/** F18: Cloudinary id of the home background, null while the admin has not chosen one. */
export const HERO_IMAGE = "hero_image";

export const heroImage = (database: Database) => setting(database, HERO_IMAGE);
