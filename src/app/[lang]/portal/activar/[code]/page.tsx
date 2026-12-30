import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActivateForm } from "@/components/portal/ActivateForm";
import { Loading } from "@/components/portal/PortalShell";
import { db, donors, inviteLinks } from "@/db";
import { hasLocale } from "@/i18n/config";

// Activación de un donante invitado solo por WhatsApp: escribe su correo y
// pasa a crear su acceso. Página pública (sin sesión): solo muestra el nombre de pila.
export default function Page({
  params,
}: PageProps<"/[lang]/portal/activar/[code]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

const t = {
  es: {
    eyebrow: "Portal de donantes",
    title: (n: string) => `¡Hola${n ? ` ${n}` : ""}! Activa tu portal.`,
    body: "Escribe tu correo. Con él entrarás a tu portal: cada vez te enviaremos un código para ingresar, sin contraseñas.",
    invalid: "Este enlace no es válido. Pídenos uno nuevo por WhatsApp.",
  },
  en: {
    eyebrow: "Donor portal",
    title: (n: string) => `Hi${n ? ` ${n}` : ""}! Activate your portal.`,
    body: "Enter your email. You'll use it to sign in: each time we'll send you a code, no password needed.",
    invalid: "This link isn't valid. Ask us for a new one on WhatsApp.",
  },
};

async function Content({
  params,
}: Pick<PageProps<"/[lang]/portal/activar/[code]">, "params">) {
  const { lang, code } = await params;
  if (!hasLocale(lang)) notFound();
  const link = /^[\w-]{4,32}$/.test(code)
    ? await db().query.inviteLinks.findFirst({
        where: eq(inviteLinks.code, code),
      })
    : undefined;
  const donor = link
    ? await db().query.donors.findFirst({ where: eq(donors.id, link.donorId) })
    : undefined;
  const first = (donor?.name ?? "").trim().split(/\s+/)[0] ?? "";
  const s = t[lang];
  return (
    <div className="container-grow max-w-[560px] py-[clamp(40px,7vw,88px)]">
      <p className="eyebrow mb-3 text-teal">{s.eyebrow}</p>
      {donor ? (
        <>
          <h1 className="h2-display text-purple">{s.title(first)}</h1>
          <p className="mt-4 mb-8 text-[18px] text-purple-muted">{s.body}</p>
          <ActivateForm lang={lang} code={code} />
        </>
      ) : (
        <p className="font-display text-2xl font-extrabold text-purple">
          {s.invalid}
        </p>
      )}
    </div>
  );
}
