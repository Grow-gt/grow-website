import { SignUp } from "@clerk/nextjs";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AuthCard } from "@/components/portal/AuthCard";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

// Destino del enlace de invitación que envía el panel: el donante confirma su correo.
export default function Page({ params }: PageProps<"/[lang]/portal/registro/[[...rest]]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/[lang]/portal/registro/[[...rest]]">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { portal } = await getDictionary(lang);
  return (
    <AuthCard title={portal.signUp.title} body={portal.signUp.body}>
      <SignUp routing="path" path={`/${lang}/portal/registro`} fallbackRedirectUrl={`/${lang}/portal`} />
    </AuthCard>
  );
}
