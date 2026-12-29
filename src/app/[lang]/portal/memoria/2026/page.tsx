import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Memoria } from "@/components/portal/Memoria";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { requireDonorReady } from "@/lib/portal";

// Memoria anual 2026: la ve cualquier donante con acceso al portal. Las cifras
// son agregadas; los aportes personales se ven en el panel del donante.
export default function Page({ params }: PageProps<"/[lang]/portal/memoria/2026">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/[lang]/portal/memoria/2026">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await requireDonorReady(lang, "/portal/memoria/2026");
  return <Memoria lang={lang} />;
}
