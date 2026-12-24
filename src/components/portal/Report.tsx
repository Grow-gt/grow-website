import Image from "next/image";
import type { Currency } from "@/db";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { formatDate, formatMoney, type getReport, type Totals } from "@/lib/portal";
import { brand } from "../Brand";
import { PrintButton } from "./PrintButton";

type Data = NonNullable<Awaited<ReturnType<typeof getReport>>>;

function totalsText(totals: Totals, lang: Locale) {
  const e = Object.entries(totals) as [Currency, number][];
  return e.length ? e.map(([c, n]) => formatMoney(n, c, lang)).join(" · ") : "—";
}

/** Informe de una actividad para donantes (pantalla e impresión/PDF). */
export function Report({ data, lang, t }: { data: Data; lang: Locale; t: Dictionary["portal"] }) {
  const { activity: a } = data;
  const r = t.report;
  const fundTotals: Totals = {};
  for (const f of a.fundUses) fundTotals[f.currency] = (fundTotals[f.currency] ?? 0) + f.amount;
  const paragraphs = a.story.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const [cover, ...gallery] = a.photos;

  return (
    <article className="report container-grow py-[clamp(40px,6vw,72px)]">
      {!a.published && (
        <p className="mb-6 rounded-full bg-coral/20 px-5 py-2 text-sm font-bold text-purple print:hidden">{r.draft}</p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-[60ch]">
          <p className="eyebrow mb-3 text-teal">
            {r.eyebrow} · {brand("Grow Together")}
          </p>
          <h1 className="h2-display text-purple">{a.title}</h1>
          <p className="mt-3 text-[17px] font-bold text-purple-muted">
            {formatDate(a.date, lang)} · {a.place}
          </p>
          {a.summary && <p className="mt-4 text-[19px] text-pretty text-purple-muted">{a.summary}</p>}
        </div>
        <PrintButton label={r.print} />
      </div>

      {data.myDonations.length > 0 && (
        <div className="mt-10 rounded-card bg-purple p-7 text-white break-inside-avoid">
          <p className="eyebrow text-turquoise">{r.yourGift}</p>
          <p className="mt-2 font-display text-[clamp(30px,4vw,44px)] leading-none font-extrabold">
            {totalsText(data.myTotals, lang)}
          </p>
          <p className="mt-3 text-sm text-on-purple-muted">
            {data.myDonations.map((d) => formatDate(d.receivedOn, lang)).join(" · ")}
          </p>
        </div>
      )}

      {cover && (
        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-panel bg-lilac break-inside-avoid">
          <Image src={cover.src} alt={cover.alt} fill sizes="(min-width: 1280px) 1184px, 100vw" className="object-cover" priority />
        </div>
      )}

      {a.results.length > 0 && (
        <section className="mt-12 break-inside-avoid">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-purple">{r.results}</h2>
          <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4">
            {a.results.map((x) => (
              <div key={x.label} className="rounded-card bg-lilac p-6">
                <p className="font-display text-[40px] leading-none font-extrabold text-purple">{x.value}</p>
                <p className="mt-2 font-bold text-purple-muted">{x.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {paragraphs.length > 0 && (
        <section className="mt-12 max-w-[68ch]">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-purple">{r.story}</h2>
          <div className="mt-5 flex flex-col gap-4 text-[18px] leading-relaxed text-ink">
            {paragraphs.map((p, i) => (
              <p key={i}>{brand(p)}</p>
            ))}
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-purple">{r.photos}</h2>
          <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
            {gallery.map((p) => (
              <figure key={p.src} className="break-inside-avoid">
                <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-lilac">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1000px) 400px, 100vw" className="object-cover" />
                </div>
                {p.alt && <figcaption className="mt-2 text-sm text-purple-muted">{p.alt}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {(a.fundUses.length > 0 || Object.keys(data.raisedTotals).length > 0) && (
        <section className="mt-12 break-inside-avoid">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-purple">{r.funds}</h2>
          {Object.keys(data.raisedTotals).length > 0 && (
            <p className="mt-3 text-purple-muted">
              {r.raised}: <strong className="text-purple">{totalsText(data.raisedTotals, lang)}</strong> ·{" "}
              {data.donorCount} {r.donors}
            </p>
          )}
          {a.fundUses.length > 0 && (
            <div className="mt-5 overflow-hidden rounded-card border border-border">
              <table className="w-full text-left text-[15px]">
                <tbody>
                  {a.fundUses.map((f, i) => (
                    <tr key={i} className="border-b border-border last:border-0">
                      <td className="px-5 py-3">{f.concept}</td>
                      <td className="px-5 py-3 text-right font-bold whitespace-nowrap">
                        {formatMoney(f.amount, f.currency, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-lilac">
                  <tr>
                    <td className="px-5 py-3 font-bold text-purple">{r.total}</td>
                    <td className="px-5 py-3 text-right font-extrabold text-purple">{totalsText(fundTotals, lang)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      )}

      <p className="mt-12 max-w-[68ch] rounded-card bg-lilac p-6 text-[15px] text-purple-muted break-inside-avoid">
        {brand(r.thanks)}
      </p>
    </article>
  );
}
