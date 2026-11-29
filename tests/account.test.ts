import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import * as a from "../src/db/account";
import { saveSetting } from "../src/db/settings";

const db = drizzle(new PGlite());

beforeAll(async () => {
  vi.stubEnv("ADMIN_EMAIL", "old@example.mg");
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "0340000000");
  await migrate(db, { migrationsFolder: "drizzle" });
}, 30_000);
afterAll(() => vi.unstubAllEnvs());

it("BR-50: the environment applies until the admin chooses a value", async () => {
  expect(await a.whatsappNumber(db)).toBe("0340000000");
  await saveSetting(db, "whatsapp_number", "0331111111");
  expect(await a.whatsappNumber(db)).toBe("0331111111");
});

it("BR-51: the e-mail changes only with the latest unexpired code, once", async () => {
  const now = Date.now();
  const first = await a.requestEmailChange(db, "a@example.mg", now);
  let code = await a.requestEmailChange(db, "new@example.mg", now);
  while (code === first) code = await a.requestEmailChange(db, "new@example.mg", now);
  await expect(a.confirmEmailChange(db, first, now)).rejects.toThrow("Code");
  await expect(a.confirmEmailChange(db, code, now + 11 * 60_000)).rejects.toThrow("expiré");
  expect(await a.adminEmail(db)).toBe("old@example.mg");

  await a.confirmEmailChange(db, code, now);
  expect(await a.adminEmail(db)).toBe("new@example.mg");
  await expect(a.confirmEmailChange(db, code, now)).rejects.toThrow("Code");
});
