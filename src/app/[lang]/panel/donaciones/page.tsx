import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteDonation } from "@/app/[lang]/panel/actions";
import { ConfirmButton, DonationForm } from "@/components/portal/PanelForms";
import { funds } from "@/components/portal/PanelNav";
import { PanelPage, td, th } from "@/components/portal/PanelPage";
import { Loading } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import {
  formatDate,
  formatMoney,
  listActivities,
  listDonations,
  listDonors,
} from "@/lib/portal";

const methodLabel = {
  transferencia: "Transferencia",
  remesa: "Remesa",
  efectivo: "Efectivo",
  otro: "Otro",
};

export default function Page({
  params,
}: PageProps<"/[lang]/panel/donaciones">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({
  params,
}: Pick<PageProps<"/[lang]/panel/donaciones">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [rows, donorRows, activityRows] = await Promise.all([
    listDonations(lang),
    listDonors(lang),
    listActivities(lang),
  ]);
  return (
    <PanelPage lang={lang} active="/donaciones" title="Donaciones">
      <h2 className="mb-3 font-display text-2xl font-extrabold text-purple">
        Registrar donación
      </h2>
      {donorRows.length === 0 ? (
        <p className="rounded-card bg-lilac p-6 text-purple-muted">
          Primero registra al donante en la pestaña Donantes.
        </p>
      ) : (
        <DonationForm
          lang={lang}
          donors={donorRows.map(({ id, name, email, phone }) => ({
            id,
            name,
            email,
            phone,
          }))}
          activities={activityRows.map(({ id, title }) => ({ id, title }))}
          funds={funds}
        />
      )}
      <h2 className="mt-10 mb-3 font-display text-2xl font-extrabold text-purple">
        Historial ({rows.length})
      </h2>
      <div className="overflow-x-auto rounded-card border border-border">
        <table className="w-full min-w-[820px] text-left text-[15px]">
          <thead className="bg-lilac text-sm text-purple">
            <tr>
              <th className={th}>Fecha</th>
              <th className={th}>Donante</th>
              <th className={th}>Destino</th>
              <th className={th}>Medio</th>
              <th className={`${th} text-right`}>Monto</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className={`${td} whitespace-nowrap`}>
                  {formatDate(r.receivedOn, lang)}
                </td>
                <td className={td}>
                  <span className="font-bold">
                    {r.donor.name || r.donor.email || r.donor.phone}
                  </span>
                  <br />
                  <span className="text-sm text-purple-muted">
                    {r.donor.email ?? r.donor.phone}
                  </span>
                </td>
                <td className={td}>{r.activity?.title ?? r.fund ?? "—"}</td>
                <td className={td}>
                  {methodLabel[r.method]}
                  {r.reference && (
                    <span className="block text-sm text-purple-muted">
                      Ref. {r.reference}
                    </span>
                  )}
                </td>
                <td className={`${td} text-right font-bold whitespace-nowrap`}>
                  {formatMoney(Number(r.amount), r.currency, lang)}
                </td>
                <td className={td}>
                  <form action={deleteDonation}>
                    <input type="hidden" name="lang" value={lang} />
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmButton
                      message={`¿Seguro que quieres eliminar esta donación de ${r.donor.name || r.donor.email || r.donor.phone} (${formatMoney(Number(r.amount), r.currency, lang)})? No se puede deshacer.`}
                    >
                      Eliminar
                    </ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td className={`${td} text-purple-muted`} colSpan={6}>
                  Aún no hay donaciones registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PanelPage>
  );
}
