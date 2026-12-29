import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActivityForm } from "@/components/portal/PanelForms";
import { PanelPage } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { getActivityById } from "@/lib/portal";

export default function Page(
  props: PageProps<"/[lang]/panel/actividades/[id]">,
) {
  return (
    <Suspense fallback={<Loading />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({
  params,
  searchParams,
}: PageProps<"/[lang]/panel/actividades/[id]">) {
  const { lang, id } = await params;
  if (!hasLocale(lang) || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [a, sp] = await Promise.all([getActivityById(lang, id), searchParams]);
  if (!a) notFound();
  return (
    <PanelPage lang={lang} active="/actividades" title={a.title}>
      <ActivityForm
        lang={lang}
        saved={sp.ok === "1"}
        values={{
          id: a.id,
          title: a.title,
          slug: a.slug,
          date: a.date,
          place: a.place,
          summary: a.summary,
          story: a.story,
          photos: a.photos.map((p) => `${p.src} | ${p.alt}`).join("\n"),
          results: a.results.map((r) => `${r.label} | ${r.value}`).join("\n"),
          fundUses: a.fundUses
            .map((f) => `${f.concept} | ${f.amount} | ${f.currency}`)
            .join("\n"),
          published: a.published,
        }}
      />
    </PanelPage>
  );
}
