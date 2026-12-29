import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PanelPage } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale, type Locale } from "@/i18n/config";
import { formatMoney, getPanelSummary } from "@/lib/portal";

export default function Page({ params }: PageProps<"/[lang]/panel">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/[lang]/panel">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const s = await getPanelSummary(lang as Locale);
  const totals = Object.entries(s.totals) as ["GTQ" | "USD", number][];
  const cards = [
    { label: "Donantes", value: String(s.donors) },
    { label: "Donaciones registradas", value: String(s.donations) },
    { label: "Actividades", value: String(s.activities) },
    {
      label: "Total recibido",
      value: totals.length
        ? totals.map(([c, n]) => formatMoney(n, c, lang)).join(" · ")
        : "—",
    },
  ];
  return (
    <PanelPage lang={lang} active="" title="Resumen">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-4">
        {cards.map((c, i) => (
          <div
            key={c.label}
            className={`rounded-card p-6 ${i === 3 ? "bg-purple text-white" : "bg-lilac"}`}
          >
            <p
              className={`eyebrow ${i === 3 ? "text-turquoise" : "text-teal"}`}
            >
              {c.label}
            </p>
            <p
              className={`mt-2 font-display text-[34px] leading-none font-extrabold ${i === 3 ? "" : "text-purple"}`}
            >
              {c.value}
            </p>
          </div>
        ))}
      </div>
      <ol className="mt-10 max-w-[70ch] list-decimal space-y-2 pl-5 text-purple-muted">
        <li>
          Registra a cada donante en{" "}
          <strong className="text-purple">Donantes</strong> (le llega una
          invitación al portal).
        </li>
        <li>
          Crea la actividad en{" "}
          <strong className="text-purple">Actividades e informes</strong>.
        </li>
        <li>
          Registra cada aporte en{" "}
          <strong className="text-purple">Donaciones</strong>, eligiendo su
          actividad o fondo.
        </li>
        <li>
          Cuando el informe esté listo, márcalo como{" "}
          <strong className="text-purple">Publicado</strong>: lo verán los
          donantes que aportaron a esa actividad.
        </li>
      </ol>
    </PanelPage>
  );
}
