"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import * as account from "@/db/account";
import { allowAttempt, forgiveAttempt } from "@/db/rate-limit";
import { saveSetting } from "@/db/settings";
import { action, UserError } from "@/lib/action";
import { alertAdmin } from "@/lib/alert";
import { requireAdmin, startSession } from "@/lib/auth";
import { hashPassword, normalizePhone, verifyPassword } from "@/lib/rules";

const TOO_MANY = "Trop d'essais. Réessayez dans 15 minutes.";
const secret = z.string().min(1).max(200);

/** BR-52: only wrong passwords use up the five tries. */
async function checkPassword(password: string) {
  if (!(await allowAttempt(db(), "account:password", 5, 15))) throw new UserError(TOO_MANY);
  if (!verifyPassword(password, await account.adminPasswordHash(db()))) {
    throw new UserError("Mot de passe actuel incorrect.");
  }
  await forgiveAttempt(db(), "account:password");
}

const askEmail = action(z.object({ email: z.string().trim().max(200) }), async ({ email }) => {
  if (!z.email().safeParse(email).success) throw new UserError("Adresse e-mail invalide.");
  if (!(await allowAttempt(db(), "account:send", 3, 15))) throw new UserError(TOO_MANY);
  const code = await account.requestEmailChange(db(), email);
  await alertAdmin(
    "Code de vérification",
    [
      `Code : ${code}`,
      `Il confirme le nouvel e-mail de connexion : ${email}`,
      `Valable ${account.CODE_MINUTES} minutes. Si ce n'est pas vous, changez le mot de passe.`,
    ].join("\n"),
  );
  refresh();
  return "Code envoyé à l'adresse actuelle.";
});

const confirmEmail = action(z.object({ code: z.string().trim().max(20) }), async ({ code }) => {
  if (!(await allowAttempt(db(), "account:code", 5, 15))) throw new UserError(TOO_MANY);
  await account.confirmEmailChange(db(), code);
  await forgiveAttempt(db(), "account:code");
  refresh();
  return "E-mail modifié.";
});

const savePassword = action(
  z.object({ current: secret, password: secret, confirm: secret }),
  async ({ current, password, confirm }) => {
    if (password.length < 12) throw new UserError("Nouveau mot de passe : 12 caractères au moins.");
    if (password !== confirm) throw new UserError("La confirmation est différente.");
    await checkPassword(current);
    await saveSetting(db(), "admin_password_hash", hashPassword(password));
    await startSession(); // the new hash ends every session, this one included
    return "Mot de passe modifié.";
  },
);

const saveNumber = action(
  z.object({ number: z.string().max(30), current: secret }),
  async ({ number, current }) => {
    const phone = normalizePhone(number);
    if (!phone) throw new UserError("Numéro invalide : un mobile malgache, 03X XX XXX XX.");
    await checkPassword(current);
    await saveSetting(db(), "whatsapp_number", phone);
    refresh();
    return "Numéro WhatsApp modifié.";
  },
);

export async function requestEmail(_state: unknown, form: FormData) {
  await requireAdmin();
  return askEmail(Object.fromEntries(form));
}

export async function verifyEmail(_state: unknown, form: FormData) {
  await requireAdmin();
  return confirmEmail(Object.fromEntries(form));
}

export async function changePassword(_state: unknown, form: FormData) {
  await requireAdmin();
  return savePassword(Object.fromEntries(form));
}

export async function changeWhatsapp(_state: unknown, form: FormData) {
  await requireAdmin();
  return saveNumber(Object.fromEntries(form));
}
