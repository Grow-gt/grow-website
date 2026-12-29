import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActivityForm } from "@/components/portal/PanelForms";
import { PanelPage } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { requireAdmin } from "@/lib/portal";

export default function Page({
  params,
}: PageProps<"/[lang]/panel/actividades/nueva">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({
  params,
}: Pick<PageProps<"/[lang]/panel/actividades/nueva">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await requireAdmin(lang);
  return (
    <PanelPage lang={lang} active="/actividades" title="Nueva actividad">
      <ActivityForm
        lang={lang}
        values={{
          title: "",
          slug: "",
          date: "",
          place: "",
          summary: "",
          story: "",
          photos: "",
          results: "",
          fundUses: "",
          published: false,
        }}
      />
    </PanelPage>
  );
}
