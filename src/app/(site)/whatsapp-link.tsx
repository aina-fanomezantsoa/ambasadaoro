import { connection } from "next/server";
import { cache, type ComponentProps } from "react";
import { db } from "@/db";
import { whatsappNumber } from "@/db/account";
import { whatsappHref } from "@/lib/whatsapp";

// Both buttons of the layout share one read; a failed one must not take the page down.
const shopHref = cache(async () => {
  await connection();
  const number = await whatsappNumber(db()).catch((error) => {
    console.error(error);
    return "";
  });
  return whatsappHref(number);
});

/** The shop's WhatsApp link, nothing while no number is set. */
export async function WhatsappLink({ children, ...props }: ComponentProps<"a">) {
  const href = await shopHref();
  if (!href) return null;
  return (
    <a {...props} href={href}>
      {children}
    </a>
  );
}
