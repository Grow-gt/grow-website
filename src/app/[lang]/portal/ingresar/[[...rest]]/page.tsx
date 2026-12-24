import { SignIn } from "@clerk/nextjs";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/portal/AuthCard";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

// Ingreso con código por correo (configurado en Clerk: sin contraseñas, solo por invitación).
export default function Page({ params }: PageProps<"/[lang]/portal/ingresar/[[...rest]]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/[lang]/portal/ingresar/[[...rest]]">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { portal } = await getDictionary(lang);
  return (
    <AuthCard title={portal.signIn.title} body={portal.signIn.body} help={portal.signIn.help}>
      <SignIn routing="path" path={`/${lang}/portal/ingresar`} fallbackRedirectUrl={`/${lang}/portal`} />
    </AuthCard>
  );
}
