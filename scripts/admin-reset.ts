// Lost access: forgets the e-mail and password chosen in the admin, so the environment ones apply again.
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { settings } from "../src/db/schema.ts";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquante (voir .env.example)");
const db = drizzle(process.env.DATABASE_URL);
await db
  .delete(settings)
  .where(inArray(settings.key, ["admin_email", "admin_password_hash", "email_change"]));
console.log("E-mail et mot de passe admin : ceux de ADMIN_EMAIL et ADMIN_PASSWORD_HASH.");
await db.$client.end();
