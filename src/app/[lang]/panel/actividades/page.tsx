import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PanelPage, td, th } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { formatDate, formatMoney, listActivities } from "@/lib/portal";

export default function Page({
  params,
}: PageProps<"/[lang]/panel/actividades">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({
  params,
}: Pick<PageProps<"/[lang]/panel/actividades">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const rows = await listActivities(lang);
  return (
    <PanelPage lang={lang} active="/actividades" title="Actividades e informes">
      <Link
        href={`/${lang}/panel/actividades/nueva`}
        className="mb-6 inline-flex rounded-full bg-purple px-6 py-3 font-bold !text-white hover:bg-purple-bright"
      >
        + Nueva actividad
      </Link>
      <div className="overflow-x-auto rounded-card border border-border">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="bg-lilac text-sm text-purple">
            <tr>
              <th className={th}>Actividad</th>
              <th className={th}>Fecha</th>
              <th className={th}>Recaudado</th>
              <th className={th}>Estado</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className={td}>
                  <span className="font-bold">{a.title}</span>
                  <span className="block text-sm text-purple-muted">
                    {a.place}
                  </span>
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  {formatDate(a.date, lang)}
                </td>
                <td className={td}>
                  {(Object.entries(a.totals) as ["GTQ" | "USD", number][])
                    .map(([c, n]) => formatMoney(n, c, lang))
                    .join(" · ") || "—"}{" "}
                  <span className="text-sm text-purple-muted">({a.count})</span>
                </td>
                <td className={td}>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${a.published ? "bg-turquoise text-purple" : "bg-lilac text-purple-muted"}`}
                  >
                    {a.published ? "Publicado" : "Borrador"}
                  </span>
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  <Link
                    href={`/${lang}/panel/actividades/${a.id}`}
                    className="font-bold underline"
                  >
                    Editar
                  </Link>{" "}
                  ·{" "}
                  <Link
                    href={`/${lang}/portal/informes/${a.slug}`}
                    className="font-bold underline"
                  >
                    Ver informe
                  </Link>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td className={`${td} text-purple-muted`} colSpan={5}>
                  Aún no hay actividades.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PanelPage>
  );
}
