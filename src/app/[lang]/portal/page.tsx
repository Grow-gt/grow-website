import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { brand } from "@/components/Brand";
import { Loading } from "@/components/portal/PortalShell";
import { contactEmail } from "@/content/home";
import { surveyText } from "@/content/survey";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { formatDate, formatMoney, getDonorDashboard, getMySurvey, type Totals } from "@/lib/portal";

export default function Page({ params }: PageProps<"/[lang]/portal">) {
  return (
    <Suspense fallback={<Loading />}>
      <Dashboard params={params} />
    </Suspense>
  );
}

function TotalsLine({ totals, lang }: { totals: Totals; lang: Locale }) {
  const entries = Object.entries(totals) as [keyof Totals, number][];
  if (!entries.length) return <>—</>;
  return <>{entries.map(([cur, n]) => formatMoney(n, cur, lang)).join(" · ")}</>;
}

async function Dashboard({ params }: Pick<PageProps<"/[lang]/portal">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [{ portal: t }, data, { survey }] = await Promise.all([getDictionary(lang), getDonorDashboard(lang), getMySurvey(lang)]);
  // Primera vez: se abre la encuesta de bienvenida (el equipo no la necesita).
  if (!survey && !data.viewer.isAdmin) redirect(`/${lang}/portal/bienvenida`);
  const d = t.dashboard;
  const name = data.donor?.name || data.viewer.name;

  return (
    <div className="container-grow py-[clamp(40px,6vw,72px)]">
      <p className="eyebrow mb-3 text-teal">{t.nav.title}</p>
      <h1 className="h2-display text-purple">
        {d.hello}
        {name ? `, ${name.split(" ")[0]}` : ""}.
      </h1>
      <p className="mt-4 max-w-[56ch] text-[19px] text-purple-muted">{brand(d.intro)}</p>

      <Link
        href={`/${lang}/portal/memoria/2026`}
        className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-card bg-purple p-7 !text-white transition-transform hover:-translate-y-1"
      >
        <span>
          <span className="eyebrow block text-turquoise">{lang === "es" ? "Nuevo" : "New"}</span>
          <span className="mt-1 block font-display text-[clamp(26px,3vw,34px)] leading-tight font-extrabold">
            {lang === "es" ? "Memoria anual 2026" : "2026 Annual Report"}
          </span>
          <span className="mt-1 block text-[15px] text-lilac">
            {lang === "es"
              ? "Lo que hicimos juntos, a quiénes llegamos y en qué se usó cada quetzal."
              : "What we did together, who we reached and how every quetzal was used."}
          </span>
        </span>
        <span className="rounded-full bg-turquoise px-5 py-2.5 font-bold text-purple">{lang === "es" ? "Ver memoria →" : "View report →"}</span>
      </Link>

      {survey?.skipped && (
        <Link
          href={`/${lang}/portal/bienvenida`}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border-2 border-border p-6 !text-purple transition-colors hover:bg-lilac"
        >
          <span>
            <span className="block font-display text-xl font-extrabold">{surveyText.reminderTitle[lang]}</span>
            <span className="text-[15px] text-purple-muted">{surveyText.reminderBody[lang]}</span>
          </span>
          <span className="font-bold">{surveyText.reminderCta[lang]}</span>
        </Link>
      )}

      {!data.donor ? (
        <div className="mt-10 rounded-card bg-lilac p-8">
          <p className="font-display text-2xl font-extrabold text-purple">{d.notDonor}</p>
          <p className="mt-3 text-purple-muted">
            {d.notDonorBody}{" "}
            <a href={`mailto:${contactEmail}`} className="font-bold !text-purple underline underline-offset-4">
              {contactEmail}
            </a>
          </p>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-card bg-purple p-7 text-white">
              <p className="eyebrow text-turquoise">{d.total}</p>
              <p className="mt-2 font-display text-[clamp(32px,4vw,48px)] leading-none font-extrabold">
                <TotalsLine totals={data.totals} lang={lang} />
              </p>
            </div>
            <div className="rounded-card bg-lilac p-7">
              <p className="eyebrow text-teal">{d.count}</p>
              <p className="mt-2 font-display text-[clamp(32px,4vw,48px)] leading-none font-extrabold text-purple">
                {data.donations.length}
              </p>
            </div>
          </div>

          <section className="mt-14" aria-labelledby="reports-title">
            <h2 id="reports-title" className="font-display text-3xl font-extrabold tracking-[-0.02em] text-purple">
              {d.reports}
            </h2>
            {data.reports.length === 0 ? (
              <p className="mt-4 text-purple-muted">{d.noReports}</p>
            ) : (
              <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
                {data.reports.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/${lang}/portal/informes/${r.slug}`}
                    className="group flex flex-col overflow-hidden rounded-card bg-lilac !text-purple transition-transform hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/9] bg-border">
                      {r.photos[0] && (
                        <Image src={r.photos[0].src} alt={r.photos[0].alt} fill sizes="400px" className="object-cover" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-2 p-6">
                      <p className="text-sm text-purple-muted">
                        {formatDate(r.date, lang)} · {r.place}
                      </p>
                      <h3 className="font-display text-2xl leading-tight font-extrabold">{r.title}</h3>
                      <p className="flex-1 text-[15px] text-purple-muted">{r.summary}</p>
                      <span className="mt-2 font-bold">{d.viewReport} →</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="mt-14" aria-labelledby="donations-title">
            <h2 id="donations-title" className="font-display text-3xl font-extrabold tracking-[-0.02em] text-purple">
              {d.donations}
            </h2>
            {data.donations.length === 0 ? (
              <p className="mt-4 text-purple-muted">{d.noDonations}</p>
            ) : (
              <div className="mt-6 overflow-x-auto rounded-card border border-border">
                <table className="w-full min-w-[560px] text-left text-[15px]">
                  <thead className="bg-lilac text-sm text-purple">
                    <tr>
                      <th className="px-5 py-3 font-bold">{d.columns.date}</th>
                      <th className="px-5 py-3 font-bold">{d.columns.destination}</th>
                      <th className="px-5 py-3 font-bold">{d.columns.method}</th>
                      <th className="px-5 py-3 text-right font-bold">{d.columns.amount}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.donations.map((row) => (
                      <tr key={row.id} className="border-t border-border">
                        <td className="px-5 py-3 whitespace-nowrap">{formatDate(row.receivedOn, lang)}</td>
                        <td className="px-5 py-3">
                          {row.activity?.published ? (
                            <Link href={`/${lang}/portal/informes/${row.activity.slug}`} className="font-bold underline">
                              {row.activity.title}
                            </Link>
                          ) : (
                            (row.activity?.title ?? row.fund ?? d.general)
                          )}
                        </td>
                        <td className="px-5 py-3">{t.methods[row.method]}</td>
                        <td className="px-5 py-3 text-right font-bold whitespace-nowrap">
                          {formatMoney(Number(row.amount), row.currency, lang)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
