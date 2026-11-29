import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { adminEmail, pendingEmail, whatsappNumber } from "@/db/account";
import { requireAdmin } from "@/lib/auth";
import { changePassword, changeWhatsapp, requestEmail, verifyEmail } from "./actions";
import { SettingForm } from "./setting-form";

export const metadata: Metadata = { title: "Paramètres", robots: { index: false } };

const currentPassword = {
  label: "Mot de passe actuel",
  name: "current",
  type: "password",
  autoComplete: "current-password",
};
const newPassword = { type: "password", autoComplete: "new-password", minLength: 12 };

async function Account() {
  await requireAdmin();
  const email = await adminEmail(db());
  const pending = await pendingEmail(db());
  const whatsapp = await whatsappNumber(db());

  return (
    <>
      <h2 className="mt-4 text-lg font-semibold">E-mail</h2>
      <p className="mt-1 break-words text-muted">Actuel : {email}</p>
      <SettingForm
        action={requestEmail}
        fields={[{ label: "Nouvel e-mail", name: "email", type: "email" }]}
        button="Envoyer le code"
      />
      {pending && (
        <>
          <p className="mt-4 break-words">
            Saisissez le code reçu sur {email} pour passer à {pending.email}.
          </p>
          <SettingForm
            action={verifyEmail}
            fields={[
              {
                label: "Code de vérification",
                name: "code",
                inputMode: "numeric",
                autoComplete: "one-time-code",
                maxLength: 6,
              },
            ]}
            button="Confirmer l'e-mail"
          />
        </>
      )}

      <h2 className="mt-10 text-lg font-semibold">Mot de passe</h2>
      <SettingForm
        action={changePassword}
        fields={[
          { ...currentPassword, label: "Ancien mot de passe" },
          { ...newPassword, label: "Nouveau mot de passe (12 caractères min.)", name: "password" },
          { ...newPassword, label: "Confirmer le nouveau mot de passe", name: "confirm" },
        ]}
        button="Changer le mot de passe"
      />

      <h2 className="mt-10 text-lg font-semibold">WhatsApp</h2>
      <SettingForm
        action={changeWhatsapp}
        fields={[
          { label: "Numéro WhatsApp", name: "number", type: "tel", defaultValue: whatsapp },
          currentPassword,
        ]}
        button="Changer le numéro"
      />
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-10">
      <Link href="/admin" className="inline-flex min-h-11 items-center text-muted">
        ← Annonces
      </Link>
      <h1 className="text-xl font-bold">Paramètres</h1>
      <Suspense fallback={<p className="mt-3 text-muted">Chargement…</p>}>
        <Account />
      </Suspense>
    </div>
  );
}
