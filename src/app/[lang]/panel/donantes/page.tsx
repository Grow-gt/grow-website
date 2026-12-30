import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  deleteDonor,
  inviteDonor,
  setDonorLanguage,
  toggleRecognition,
} from "@/app/[lang]/panel/actions";
import {
  BulkDonorForm,
  ConfirmButton,
  DonorForm,
  LanguageSelect,
  WhatsAppInviteButton,
} from "@/components/portal/PanelForms";
import { funds } from "@/components/portal/PanelNav";
import { PanelPage, td, th } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { formatMoney, listActivities, listDonors } from "@/lib/portal";

export default function Page({ params }: PageProps<"/[lang]/panel/donantes">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({
  params,
}: Pick<PageProps<"/[lang]/panel/donantes">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [rows, activityRows] = await Promise.all([
    listDonors(lang),
    listActivities(lang),
  ]);
  const options = activityRows.map((a) => ({ id: a.id, title: a.title }));
  return (
    <PanelPage lang={lang} active="/donantes" title="Donantes">
      <h2 className="mb-3 font-display text-2xl font-extrabold text-purple">
        Nuevo donante
      </h2>
      <DonorForm lang={lang} activities={options} funds={funds} />
      <details className="mt-6">
        <summary className="cursor-pointer font-display text-2xl font-extrabold text-purple">
          Carga masiva
        </summary>
        <div className="mt-3">
          <BulkDonorForm lang={lang} activities={options} funds={funds} />
        </div>
      </details>
      <h2 className="mt-10 mb-3 font-display text-2xl font-extrabold text-purple">
        Lista ({rows.length})
      </h2>
      <div className="overflow-x-auto rounded-card border border-border">
        <table className="w-full min-w-[720px] text-left text-[15px]">
          <thead className="bg-lilac text-sm text-purple">
            <tr>
              <th className={th}>Nombre</th>
              <th className={th}>Correo</th>
              <th className={th}>País · teléfono · idioma</th>
              <th className={th}>Donaciones</th>
              <th className={th}>Nombre en informes</th>
              <th className={th}>Portal</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => (
              <tr key={d.id} className="border-t border-border">
                <td className={`${td} font-bold`}>
                  {d.name || (
                    <span className="font-normal text-purple-muted">
                      Pendiente
                    </span>
                  )}
                </td>
                <td className={td}>
                  {d.email ?? (
                    <span className="text-purple-muted">Solo WhatsApp</span>
                  )}
                </td>
                <td className={td}>
                  <span className="block">
                    {d.country ?? "—"} · {d.phone ?? "—"}
                  </span>
                  <form action={setDonorLanguage} className="mt-1">
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="id" value={d.id} />
                    <LanguageSelect value={d.language} />
                  </form>
                </td>
                <td className={td}>
                  {d.count}{" "}
                  {d.count > 0 && (
                    <span className="text-purple-muted">
                      ·{" "}
                      {(Object.entries(d.totals) as ["GTQ" | "USD", number][])
                        .map(([c, n]) => formatMoney(n, c, lang))
                        .join(" · ")}
                    </span>
                  )}
                </td>
                <td className={td}>
                  <form
                    action={toggleRecognition}
                    className="flex items-center gap-2"
                  >
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="id" value={d.id} />
                    <span className="text-sm text-purple-muted">
                      {d.recognitionConsent ? "Con permiso" : "Anónimo"}
                    </span>
                    <button
                      type="submit"
                      className="cursor-pointer text-sm font-bold text-purple underline"
                    >
                      Cambiar
                    </button>
                  </form>
                </td>
                <td className={td}>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <form
                      action={inviteDonor}
                      className="flex items-center gap-2"
                    >
                      <input type="hidden" name="lang" value={lang} />
                      <input type="hidden" name="id" value={d.id} />
                      <span className="text-sm text-purple-muted">
                        {d.onboardedAt
                          ? "Perfil completo"
                          : d.invitedAt
                            ? "Invitado"
                            : "Sin invitar"}
                      </span>
                      <button
                        type="submit"
                        className="cursor-pointer text-sm font-bold text-purple underline"
                      >
                        {d.invitedAt ? "Reenviar correo" : "Invitar por correo"}
                      </button>
                    </form>
                    <span className="text-purple-muted">·</span>
                    <WhatsAppInviteButton lang={lang} id={d.id} />
                  </div>
                </td>
                <td className={td}>
                  <form action={deleteDonor}>
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="id" value={d.id} />
                    <ConfirmButton
                      message={`¿Seguro que quieres eliminar a ${d.name || d.email || d.phone}? Se borran también sus ${d.count} donación(es), su encuesta y su acceso al portal. No se puede deshacer.`}
                    >
                      Eliminar
                    </ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td className={`${td} text-purple-muted`} colSpan={7}>
                  Aún no hay donantes registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PanelPage>
  );
}
