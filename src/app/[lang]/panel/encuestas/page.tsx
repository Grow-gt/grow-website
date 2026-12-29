import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PanelPage, td, th } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { optionLabel } from "@/content/survey";
import { hasLocale } from "@/i18n/config";
import { formatDate, listSurveys } from "@/lib/portal";

export default function Page({ params }: PageProps<"/[lang]/panel/encuestas">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({
  params,
}: Pick<PageProps<"/[lang]/panel/encuestas">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const rows = await listSurveys(lang);
  const answered = rows.filter((r) => !r.skipped);
  const count = (key: string, field: "participation" | "pillars") =>
    answered.filter((r) => r[field].includes(key)).length;
  const summary = [
    { label: "Respondidas", value: answered.length },
    { label: "«Ahora no»", value: rows.length - answered.length },
    {
      label: "Quieren ser voluntarios",
      value: count("volunteer", "participation"),
    },
    {
      label: "Refirieron a alguien",
      value: answered.filter((r) => r.referralName || r.referralContact).length,
    },
    {
      label: "Aceptan que los contactemos",
      value: answered.filter((r) => r.wantsContact).length,
    },
  ];

  return (
    <PanelPage lang={lang} active="/encuestas" title="Encuestas de bienvenida">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
        {summary.map((s, i) => (
          <div
            key={s.label}
            className={`rounded-card p-5 ${i === 0 ? "bg-purple text-white" : "bg-lilac"}`}
          >
            <p
              className={`font-display text-[36px] leading-none font-extrabold ${i === 0 ? "text-turquoise" : "text-purple"}`}
            >
              {s.value}
            </p>
            <p
              className={`mt-1.5 text-sm font-bold ${i === 0 ? "text-lilac" : "text-purple-muted"}`}
            >
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 mb-3 font-display text-2xl font-extrabold text-purple">
        Respuestas ({answered.length})
      </h2>
      <div className="overflow-x-auto rounded-card border border-border">
        <table className="w-full min-w-[980px] text-left text-[15px]">
          <thead className="bg-lilac text-sm text-purple">
            <tr>
              <th className={th}>Persona</th>
              <th className={th}>Cómo quiere participar</th>
              <th className={th}>Pilares</th>
              <th className={th}>Referido</th>
              <th className={th}>Contactar</th>
              <th className={th}>Sugerencias</th>
            </tr>
          </thead>
          <tbody>
            {answered.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className={td}>
                  <span className="font-bold">
                    {r.donorName ?? "Sin registro de donante"}
                  </span>
                  <span className="block text-sm text-purple-muted">
                    {r.email}
                  </span>
                  <span className="block text-xs text-purple-muted">
                    {formatDate(r.updatedAt.toISOString().slice(0, 10), lang)}
                    {r.recognitionConsent ? " · acepta agradecimientos" : ""}
                  </span>
                </td>
                <td className={td}>
                  {r.participation
                    .map((k) => optionLabel("participation", k))
                    .join(", ") || "—"}
                </td>
                <td className={td}>
                  {r.pillars.map((k) => optionLabel("pillars", k)).join(", ") ||
                    "—"}
                </td>
                <td className={td}>
                  {r.referralName || r.referralContact ? (
                    <>
                      {r.referralName ?? "—"}
                      <span className="block text-sm text-purple-muted">
                        {r.referralContact}
                      </span>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className={td}>
                  {r.wantsContact === null ? "—" : r.wantsContact ? "Sí" : "No"}
                </td>
                <td className={`${td} max-w-[280px] whitespace-pre-line`}>
                  {r.suggestions ?? "—"}
                </td>
              </tr>
            ))}
            {answered.length === 0 && (
              <tr>
                <td className={`${td} text-purple-muted`} colSpan={6}>
                  Aún no hay respuestas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PanelPage>
  );
}
