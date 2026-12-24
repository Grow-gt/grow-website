import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Memoria } from "@/components/portal/Memoria";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { getDonorDashboard, type Totals } from "@/lib/portal";

// Memoria anual 2026: la ve cualquier donante con acceso al portal. Las cifras
// son agregadas; solo «Tu aporte en 2026» es personal.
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
  const data = await getDonorDashboard(lang);
  const personal: Totals = {};
  for (const d of data.donations) {
    if (d.receivedOn.startsWith("2026")) personal[d.currency] = (personal[d.currency] ?? 0) + Number(d.amount);
  }
  return <Memoria lang={lang} personal={personal} />;
}
