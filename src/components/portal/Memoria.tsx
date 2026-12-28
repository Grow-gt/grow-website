import Image from "next/image";
import type { ReactNode } from "react";
import { memoria as m } from "@/content/memoria-2026";
import type { Locale } from "@/i18n/config";
import { formatMoney, type Totals } from "@/lib/portal";
import { brand } from "../Brand";
import { PrintButton } from "./PrintButton";

const q = (n: number, lang: Locale) => formatMoney(n, "GTQ", lang);
const usd = (n: number, lang: Locale) => formatMoney(n, "USD", lang);
const round2 = (n: number) => Math.round(n * 100) / 100;
/** Un monto en ambas monedas (cada línea se redondea; los totales suman líneas). */
const both = (line: { gtq?: number; usd?: number; amount?: number }) => {
  const r = m.exchangeRate;
  if (line.usd !== undefined) return { gtq: round2(line.usd * r), usd: line.usd };
  const g = line.gtq ?? line.amount ?? 0;
  return { gtq: g, usd: round2(g / r) };
};
const sum = (xs: { gtq: number; usd: number }[]) => ({
  gtq: round2(xs.reduce((s, x) => s + x.gtq, 0)),
  usd: round2(xs.reduce((s, x) => s + x.usd, 0)),
});

/** Fila del estado financiero con columnas GTQ y USD. */
function Row({ label, v, lang, strong = false }: { label: string; v: { gtq: number; usd: number }; lang: Locale; strong?: boolean }) {
  return (
    <tr className={strong ? "font-extrabold text-purple" : "border-b border-border"}>
      <td className="px-4 py-2.5">{label}</td>
      <td className="px-4 py-2.5 text-right tabular-nums">{q(v.gtq, lang)}</td>
      <td className="px-4 py-2.5 text-right tabular-nums">{usd(v.usd, lang)}</td>
    </tr>
  );
}

/** Una hoja del informe: en pantalla se ve como página; al imprimir ocupa una página carta. */
function Sheet({
  n,
  children,
  dark = false,
  bleed = false,
}: {
  n: number;
  children: ReactNode;
  /** Hoja con fondo morado (texto claro). */
  dark?: boolean;
  /** Sin margen interior (la portada lleva la foto a sangre). */
  bleed?: boolean;
}) {
  return (
    <section className={`sheet relative flex flex-col ${dark ? "bg-purple text-white" : "bg-white"} ${bleed ? "!p-0" : ""}`}>
      {children}
      <footer
        className={`mt-auto flex justify-between pt-6 text-[11px] font-bold tracking-[0.12em] uppercase ${
          dark ? "text-on-purple-muted" : "text-purple-muted"
        } ${bleed ? "px-14 pb-10" : ""}`}
      >
        <span>Grow Together · Memoria anual 2026</span>
        <span>{n} / 10</span>
      </footer>
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow mb-3 text-teal">{children}</p>;
}

function H2({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-[40px] leading-[1] font-extrabold tracking-[-0.03em] text-purple">{children}</h2>;
}

/** Barras horizontales de una sola serie (magnitud). Valor escrito junto a cada barra. */
function Bars({ rows, lang }: { rows: { label: string; amount: number; usd: number }[]; lang: Locale }) {
  const max = Math.max(...rows.map((r) => r.amount));
  return (
    <div role="table" aria-label="" className="flex flex-col gap-3">
      {rows.map((r) => (
        <div key={r.label} role="row" className="grid grid-cols-[150px_1fr_110px] items-center gap-3 text-[14px]">
          <span role="rowheader" className="font-bold text-ink">
            {r.label}
          </span>
          <span className="h-4 rounded-r-[4px] bg-lilac" aria-hidden>
            <span className="block h-full rounded-r-[4px] bg-purple" style={{ width: `${(r.amount / max) * 100}%` }} />
          </span>
          <span role="cell" className="text-right font-bold text-ink tabular-nums">
            {q(r.amount, lang)}
            <span className="block text-[12px] font-normal text-purple-muted">{usd(r.usd, lang)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function Memoria({ lang, personal }: { lang: Locale; personal?: Totals }) {
  const t = (x: { es: string; en: string }) => x[lang];
  const f = m.finance;
  const income = f.income.map((r) => ({ label: t(r.label), v: both(r) }));
  const expenses = f.expenses.map((r) => ({ label: t(r.label), program: r.program, v: both(r) }));
  const totalIn = sum(income.map((r) => r.v));
  const totalOut = sum(expenses.map((r) => r.v));
  const resultV = { gtq: round2(totalIn.gtq - totalOut.gtq), usd: round2(totalIn.usd - totalOut.usd) };
  const spent = totalOut.gtq;
  const programs = f.expenses.filter((e) => e.program).reduce((s, r) => s + r.amount, 0);
  const kind = m.inKind.items.map((r) => ({ label: t(r.label), v: both(r) }));
  const inKindV = sum(kind.map((r) => r.v));
  const economicV = sum([totalOut, inKindV]);
  const pct = (n: number) => `${((n / spent) * 100).toFixed(0)} %`;
  const personalEntries = Object.entries(personal ?? {}) as ["GTQ" | "USD", number][];

  return (
    <div className="memoria bg-lilac py-10 print:bg-white print:py-0">
      <div className="mx-auto mb-6 flex max-w-[816px] flex-wrap items-center justify-between gap-4 px-4 print:hidden">
        <p className="text-sm font-bold text-purple-muted">{t(m.status)}</p>
        <PrintButton label={lang === "es" ? "Descargar PDF" : "Download PDF"} />
      </div>

      <div className="mx-auto flex max-w-[816px] flex-col gap-6 print:gap-0">
        {/* 1 · Portada */}
        <Sheet n={1} bleed>
          <div className="relative h-[560px] overflow-hidden">
            <Image src={m.cover.photo.src} alt={t(m.cover.photo.alt)} fill priority sizes="816px" className="object-cover" />
          </div>
          <div className="flex flex-1 flex-col px-14 pt-10">
            <Image src="/brand/logo.png" alt="Grow Together (GROW)" width={1275} height={522} className="h-12 w-auto self-start" />
            <h1 className="mt-8 font-display text-[64px] leading-[0.95] font-extrabold tracking-[-0.04em] text-purple">{t(m.cover.title)}</h1>
            <p className="mt-3 font-display text-[26px] font-bold text-teal">{t(m.cover.subtitle)}</p>
            <p className="mt-auto text-[13px] font-bold text-purple-muted">{t(m.status)}</p>
          </div>
        </Sheet>

        {/* 2 · Mensaje */}
        <Sheet n={2}>
          <Eyebrow>{t(m.message.eyebrow)}</Eyebrow>
          <H2>{t(m.message.title)}</H2>
          <div className="mt-6 flex flex-col gap-4 text-[17px] leading-relaxed text-ink">
            {m.message.paragraphs.map((p, i) => (
              <p key={i}>{brand(t(p))}</p>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-card bg-purple p-6 text-white">
              <p className="eyebrow text-turquoise">{lang === "es" ? "Misión" : "Mission"}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-lilac">{t(m.message.mission)}</p>
            </div>
            <div className="rounded-card bg-lilac p-6">
              <p className="eyebrow text-teal">{lang === "es" ? "Visión" : "Vision"}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-purple-muted">{t(m.message.vision)}</p>
            </div>
          </div>
        </Sheet>

        {/* 3 · ¿Por qué Concepción Pinula? */}
        <Sheet n={3}>
          <Eyebrow>{t(m.why.eyebrow)}</Eyebrow>
          <H2>{t(m.why.title)}</H2>
          <div className="mt-6 grid grid-cols-[1fr_210px] gap-6">
            <div className="flex flex-col gap-4 text-[16px] leading-relaxed text-ink">
              {m.why.paragraphs.map((p, i) => (
                <p key={i}>{brand(t(p))}</p>
              ))}
            </div>
            <figure className="relative h-[280px] overflow-hidden rounded-card bg-lilac">
              <Image src={m.why.photo.src} alt={t(m.why.photo.alt)} fill sizes="210px" className="object-cover" />
            </figure>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {m.why.facts.map((x, i) => (
              <div key={i} className={`rounded-card p-5 ${i === 0 ? "bg-purple text-white" : "bg-lilac"}`}>
                <p className={`font-display text-[32px] leading-none font-extrabold ${i === 0 ? "text-turquoise" : "text-purple"}`}>{x.value}</p>
                <p className={`mt-1.5 text-[13px] font-bold ${i === 0 ? "text-lilac" : "text-purple-muted"}`}>{t(x.label)}</p>
              </div>
            ))}
          </div>
          <figure className="relative mt-5 h-[200px] overflow-hidden rounded-card bg-lilac">
            <Image src={m.why.wide.src} alt={t(m.why.wide.alt)} fill sizes="704px" className="object-cover object-[50%_60%]" />
          </figure>
          <p className="mt-4 text-[11px] leading-snug text-purple-muted">{t(m.why.sources)}</p>
        </Sheet>

        {/* 4 · La jornada */}
        <Sheet n={4}>
          <Eyebrow>{t(m.activity.eyebrow)}</Eyebrow>
          <H2>{t(m.activity.title)}</H2>
          <p className="mt-2 font-bold text-teal">{t(m.activity.meta)}</p>
          <div className="mt-5 flex flex-col gap-3 text-[16px] leading-relaxed text-ink">
            {m.activity.paragraphs.map((p, i) => (
              <p key={i}>{brand(t(p))}</p>
            ))}
          </div>
          <figure className="relative mt-5 h-[420px] overflow-hidden rounded-card bg-lilac">
            <Image src={m.activity.photo.src} alt={t(m.activity.photo.alt)} fill sizes="704px" className="object-cover" />
          </figure>
          <div className="mt-5 grid grid-cols-6 gap-2">
            {m.activity.details.map((x, i) => (
              <div key={i} className="rounded-[18px] bg-lilac p-3">
                <p className="font-display text-[26px] leading-none font-extrabold text-purple">{x.value}</p>
                <p className="mt-1 text-[11px] leading-tight font-bold text-purple-muted">{t(x.label)}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-purple-muted">{t(m.activity.pending)}</p>
        </Sheet>

        {/* 5 · Cifras y voluntarios */}
        <Sheet n={5}>
          <Eyebrow>{t(m.numbers.eyebrow)}</Eyebrow>
          <H2>{t(m.numbers.title)}</H2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {m.numbers.items.map((x, i) => (
              <div key={i} className={`rounded-card p-5 ${i === 0 ? "bg-purple text-white" : "bg-lilac"}`}>
                <p className={`font-display text-[40px] leading-none font-extrabold ${i === 0 ? "text-turquoise" : "text-purple"}`}>{x.value}</p>
                <p className={`mt-1.5 text-[13px] leading-snug font-bold ${i === 0 ? "text-lilac" : "text-purple-muted"}`}>{t(x.label)}</p>
              </div>
            ))}
          </div>
          <figure className="mt-5">
            <div className="relative h-[290px] overflow-hidden rounded-card bg-lilac">
              <Image src={m.activity.team.src} alt={t(m.activity.team.alt)} fill sizes="704px" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-[13px] font-bold text-purple-muted">{t(m.activity.team.caption)}</figcaption>
          </figure>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {m.activity.gallery.map((g) => (
              <div key={g.src} className="relative h-[150px] overflow-hidden rounded-[18px] bg-lilac">
                <Image src={g.src} alt={t(g.alt)} fill sizes="230px" className="object-cover" />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-purple-muted">{t(m.numbers.note)}</p>
        </Sheet>

        {/* 6 · Estado de ingresos y egresos */}
        <Sheet n={6}>
          <Eyebrow>{t(f.eyebrow)}</Eyebrow>
          <H2>{t(f.title)}</H2>
          <p className="mt-3 text-[13px] text-purple-muted">{t(f.intro)}</p>
          <table className="mt-6 w-full text-[15px]">
            <thead>
              <tr className="text-[12px] tracking-[0.12em] text-purple-muted uppercase">
                <th className="px-4 py-2 text-left font-bold">{t(f.labels.concept)}</th>
                <th className="px-4 py-2 text-right font-bold">GTQ</th>
                <th className="px-4 py-2 text-right font-bold">USD</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th colSpan={3} className="bg-lilac px-4 py-2 text-left text-[13px] font-bold tracking-[0.12em] text-purple uppercase">
                  {t(f.labels.income)}
                </th>
              </tr>
              {income.map((r) => (
                <Row key={r.label} label={r.label} v={r.v} lang={lang} />
              ))}
              <Row label={t(f.labels.totalIncome)} v={totalIn} lang={lang} strong />
              <tr>
                <th colSpan={3} className="bg-lilac px-4 py-2 text-left text-[13px] font-bold tracking-[0.12em] text-purple uppercase">
                  {t(f.labels.expenses)}
                </th>
              </tr>
              {expenses.map((r) => (
                <Row key={r.label} label={r.label} v={r.v} lang={lang} />
              ))}
              <Row label={t(f.labels.totalExpenses)} v={totalOut} lang={lang} strong />
            </tbody>
            <tfoot>
              <tr className="bg-purple text-white">
                <td className="px-4 py-3.5 font-extrabold">{t(f.labels.result)}</td>
                <td className="px-4 py-3.5 text-right font-extrabold tabular-nums">{q(resultV.gtq, lang)}</td>
                <td className="px-4 py-3.5 text-right font-extrabold tabular-nums">{usd(resultV.usd, lang)}</td>
              </tr>
            </tfoot>
          </table>
        </Sheet>

        {/* 7 · Uso de los fondos */}
        <Sheet n={7}>
          <Eyebrow>{t(f.eyebrow)}</Eyebrow>
          <H2>{t(f.labels.breakdown)}</H2>
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-card bg-purple p-5 text-white">
              <p className="font-display text-[40px] leading-none font-extrabold text-turquoise">{pct(programs)}</p>
              <p className="mt-1.5 text-[13px] font-bold text-lilac">{t(f.labels.programs)}</p>
            </div>
            <div className="rounded-card bg-lilac p-5">
              <p className="font-display text-[40px] leading-none font-extrabold text-purple">{pct(spent - programs)}</p>
              <p className="mt-1.5 text-[13px] font-bold text-purple-muted">{t(f.labels.logistics)}</p>
            </div>
            <div className="rounded-card bg-lilac p-5">
              <p className="font-display text-[40px] leading-none font-extrabold text-purple">0 %</p>
              <p className="mt-1.5 text-[13px] font-bold text-purple-muted">
                {t(f.labels.admin)} · {t(f.labels.adminNote)}
              </p>
            </div>
          </div>
          <div className="mt-10">
            <Bars
              lang={lang}
              rows={[...expenses].sort((a, b) => b.v.gtq - a.v.gtq).map((r) => ({ label: r.label, amount: r.v.gtq, usd: r.v.usd }))}
            />
          </div>
        </Sheet>

        {/* 8 · Aportes en especie */}
        <Sheet n={8}>
          <Eyebrow>{t(m.inKind.eyebrow)}</Eyebrow>
          <H2>{t(m.inKind.title)}</H2>
          <p className="mt-3 text-[15px] text-purple-muted">{t(m.inKind.intro)}</p>
          <table className="mt-6 w-full text-[15px]">
            <thead>
              <tr className="text-[12px] tracking-[0.12em] text-purple-muted uppercase">
                <th className="px-4 py-2 text-left font-bold">{t(f.labels.concept)}</th>
                <th className="px-4 py-2 text-right font-bold">GTQ</th>
                <th className="px-4 py-2 text-right font-bold">USD</th>
              </tr>
            </thead>
            <tbody>
              {kind.map((r) => (
                <Row key={r.label} label={r.label} v={r.v} lang={lang} />
              ))}
              <Row label={t(m.inKind.labels.total)} v={inKindV} lang={lang} strong />
            </tbody>
          </table>
          <div className="mt-8 rounded-card bg-purple p-7 text-white">
            <p className="eyebrow text-turquoise">{t(m.inKind.labels.economic)}</p>
            <p className="mt-2 font-display text-[48px] leading-none font-extrabold">
              {q(economicV.gtq, lang)} <span className="text-[26px] text-lilac">· {usd(economicV.usd, lang)}</span>
            </p>
            <p className="mt-3 text-[13px] text-on-purple-muted">{t(m.inKind.labels.economicNote)}</p>
          </div>
          <p className="mt-4 text-[13px] text-purple-muted">{t(m.inKind.note)}</p>
        </Sheet>

        {/* 9 · Posición al cierre y transparencia */}
        <Sheet n={9}>
          <Eyebrow>{t(m.closing.eyebrow)}</Eyebrow>
          <H2>{t(m.closing.title)}</H2>
          <table className="mt-6 w-full text-[15px]">
            <tbody>
              {m.closing.position.map((r) => (
                <tr key={r.label.es} className="border-b border-border">
                  <td className="px-4 py-2.5">{t(r.label)}</td>
                  <td className="px-4 py-2.5 text-right font-bold tabular-nums">{t(r.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-card bg-lilac p-6">
              <p className="font-display text-[20px] font-extrabold text-purple">{t(m.closing.pendingTitle)}</p>
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[14px] text-purple-muted">
                {m.closing.pending.map((p, i) => (
                  <li key={i}>{t(p)}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-card bg-purple p-6 text-white">
              <p className="font-display text-[20px] font-extrabold">{lang === "es" ? "Nuestros compromisos" : "Our commitments"}</p>
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[14px] text-lilac">
                {m.closing.commitments.map((p, i) => (
                  <li key={i}>{t(p)}</li>
                ))}
              </ul>
            </div>
          </div>
        </Sheet>

        {/* 10 · Gracias */}
        <Sheet n={10} dark>
          <Image src="/brand/logo-white.png" alt="Grow Together (GROW)" width={1275} height={522} className="h-12 w-auto self-start" />
          <h2 className="mt-12 font-display text-[52px] leading-[0.95] font-extrabold tracking-[-0.04em]">{t(m.thanks.title)}</h2>
          <p className="mt-4 max-w-[52ch] text-[18px] leading-relaxed text-lilac">{t(m.thanks.body)}</p>
          <div className="mt-8">
            <p className="eyebrow text-turquoise">{t(m.thanks.goalsTitle)}</p>
            <ol className="mt-3 flex flex-col gap-2.5">
              {m.thanks.goals.map((g, i) => (
                <li key={i} className="flex gap-3 text-[16px] text-white">
                  <span className="font-display font-extrabold text-turquoise">{i + 1}</span>
                  {t(g)}
                </li>
              ))}
            </ol>
          </div>
          {personalEntries.length > 0 && (
            <div className="mt-8 rounded-card bg-white/10 p-6">
              <p className="eyebrow text-turquoise">{lang === "es" ? "Tu aporte en 2026" : "Your 2026 giving"}</p>
              <p className="mt-2 font-display text-[40px] leading-none font-extrabold">
                {personalEntries.map(([c, n]) => formatMoney(n, c, lang)).join(" · ")}
              </p>
            </div>
          )}
          <p className="mt-auto pt-10 text-[15px] font-bold text-turquoise">{t(m.thanks.contact)}</p>
        </Sheet>
      </div>
    </div>
  );
}
