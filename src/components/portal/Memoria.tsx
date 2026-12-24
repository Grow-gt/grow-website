import Image from "next/image";
import type { ReactNode } from "react";
import { memoria as m } from "@/content/memoria-2026";
import type { Locale } from "@/i18n/config";
import { formatMoney, type Totals } from "@/lib/portal";
import { brand } from "../Brand";
import { PrintButton } from "./PrintButton";

const q = (n: number, lang: Locale) => formatMoney(n, "GTQ", lang);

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
function Bars({ rows, lang }: { rows: { label: string; amount: number }[]; lang: Locale }) {
  const max = Math.max(...rows.map((r) => r.amount));
  return (
    <div role="table" aria-label="" className="flex flex-col gap-3">
      {rows.map((r) => (
        <div key={r.label} role="row" className="grid grid-cols-[150px_1fr_96px] items-center gap-3 text-[14px]">
          <span role="rowheader" className="font-bold text-ink">
            {r.label}
          </span>
          <span className="h-4 rounded-r-[4px] bg-lilac" aria-hidden>
            <span className="block h-full rounded-r-[4px] bg-purple" style={{ width: `${(r.amount / max) * 100}%` }} />
          </span>
          <span role="cell" className="text-right font-bold text-ink tabular-nums">
            {q(r.amount, lang)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Memoria({ lang, personal }: { lang: Locale; personal?: Totals }) {
  const t = (x: { es: string; en: string }) => x[lang];
  const f = m.finance;
  const gross = f.income.reduce((s, r) => s + r.amount, 0);
  const net = gross - f.reserve.amount;
  const spent = f.expenses.reduce((s, r) => s + r.amount, 0);
  const programs = f.expenses.filter((e) => e.program).reduce((s, r) => s + r.amount, 0);
  const result = net - spent;
  const inKind = m.inKind.items.reduce((s, r) => s + r.amount, 0);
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

        {/* 3 · Cifras */}
        <Sheet n={3}>
          <Eyebrow>{t(m.numbers.eyebrow)}</Eyebrow>
          <H2>{t(m.numbers.title)}</H2>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {m.numbers.items.map((x, i) => (
              <div key={i} className={`rounded-card p-6 ${i === 0 ? "bg-purple text-white" : "bg-lilac"}`}>
                <p className={`font-display text-[52px] leading-none font-extrabold ${i === 0 ? "text-turquoise" : "text-purple"}`}>{x.value}</p>
                <p className={`mt-2 text-[15px] font-bold ${i === 0 ? "text-lilac" : "text-purple-muted"}`}>{t(x.label)}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-purple-muted">{t(m.numbers.note)}</p>
        </Sheet>

        {/* 4 · Actividad destacada */}
        <Sheet n={4}>
          <Eyebrow>{t(m.activity.eyebrow)}</Eyebrow>
          <H2>{t(m.activity.title)}</H2>
          <p className="mt-2 font-bold text-teal">{t(m.activity.meta)}</p>
          <div className="mt-6 flex flex-col gap-4 text-[17px] leading-relaxed text-ink">
            {m.activity.paragraphs.map((p, i) => (
              <p key={i}>{brand(t(p))}</p>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {m.activity.details.map((x, i) => (
              <div key={i} className="rounded-card bg-lilac p-5">
                <p className="font-display text-[36px] leading-none font-extrabold text-purple">{x.value}</p>
                <p className="mt-1.5 text-[13px] font-bold text-purple-muted">{t(x.label)}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-purple-muted">{t(m.activity.pending)}</p>
        </Sheet>

        {/* 5 · Programas */}
        <Sheet n={5}>
          <Eyebrow>{t(m.programs.eyebrow)}</Eyebrow>
          <H2>{t(m.programs.title)}</H2>
          <div className="mt-8 flex flex-col gap-4">
            {m.programs.items.map((x, i) => (
              <div key={i} className="rounded-card bg-lilac p-7">
                <p className="font-display text-[26px] leading-tight font-extrabold text-purple">{t(x.title)}</p>
                <p className="mt-2 text-[16px] leading-relaxed text-purple-muted">{t(x.body)}</p>
              </div>
            ))}
          </div>
        </Sheet>

        {/* 6 · Estado de ingresos y egresos */}
        <Sheet n={6}>
          <Eyebrow>{t(f.eyebrow)}</Eyebrow>
          <H2>{t(f.title)}</H2>
          <p className="mt-3 text-[13px] text-purple-muted">{t(f.intro)}</p>
          <table className="mt-6 w-full text-[15px]">
            <tbody>
              <tr>
                <th colSpan={2} className="bg-lilac px-4 py-2 text-left text-[13px] font-bold tracking-[0.12em] text-purple uppercase">
                  {t(f.labels.income)}
                </th>
              </tr>
              {f.income.map((r) => (
                <tr key={r.label.es} className="border-b border-border">
                  <td className="px-4 py-2.5">{t(r.label)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{q(r.amount, lang)}</td>
                </tr>
              ))}
              <tr className="border-b border-border font-bold">
                <td className="px-4 py-2.5">{t(f.labels.grossIncome)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{q(gross, lang)}</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-4 py-2.5">{t(f.reserve.label)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">−{q(f.reserve.amount, lang)}</td>
              </tr>
              <tr className="font-extrabold text-purple">
                <td className="px-4 py-3">{t(f.labels.netIncome)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{q(net, lang)}</td>
              </tr>
              <tr>
                <th colSpan={2} className="bg-lilac px-4 py-2 text-left text-[13px] font-bold tracking-[0.12em] text-purple uppercase">
                  {t(f.labels.expenses)}
                </th>
              </tr>
              {f.expenses.map((r) => (
                <tr key={r.label.es} className="border-b border-border">
                  <td className="px-4 py-2.5">{t(r.label)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{q(r.amount, lang)}</td>
                </tr>
              ))}
              <tr className="font-extrabold text-purple">
                <td className="px-4 py-3">{t(f.labels.totalExpenses)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{q(spent, lang)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-purple text-white">
                <td className="px-4 py-3.5 font-extrabold">{t(f.labels.result)}</td>
                <td className="px-4 py-3.5 text-right font-extrabold tabular-nums">
                  {result < 0 ? "−" : ""}
                  {q(Math.abs(result), lang)}
                </td>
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
              rows={[...f.expenses].sort((a, b) => b.amount - a.amount).map((r) => ({ label: t(r.label), amount: r.amount }))}
            />
          </div>
        </Sheet>

        {/* 8 · Aportes en especie */}
        <Sheet n={8}>
          <Eyebrow>{t(m.inKind.eyebrow)}</Eyebrow>
          <H2>{t(m.inKind.title)}</H2>
          <p className="mt-3 text-[15px] text-purple-muted">{t(m.inKind.intro)}</p>
          <table className="mt-6 w-full text-[15px]">
            <tbody>
              {m.inKind.items.map((r) => (
                <tr key={r.label.es} className="border-b border-border">
                  <td className="px-4 py-2.5">{t(r.label)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{q(r.amount, lang)}</td>
                </tr>
              ))}
              <tr className="font-extrabold text-purple">
                <td className="px-4 py-3">{t(m.inKind.labels.total)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{q(inKind, lang)}</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-8 rounded-card bg-purple p-7 text-white">
            <p className="eyebrow text-turquoise">{t(m.inKind.labels.economic)}</p>
            <p className="mt-2 font-display text-[48px] leading-none font-extrabold">{q(spent + inKind, lang)}</p>
            <p className="mt-3 text-[13px] text-on-purple-muted">{t(m.inKind.labels.economicNote)}</p>
          </div>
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
          <h2 className="mt-16 font-display text-[56px] leading-[0.95] font-extrabold tracking-[-0.04em]">{t(m.thanks.title)}</h2>
          <p className="mt-6 max-w-[52ch] text-[18px] leading-relaxed text-lilac">{t(m.thanks.body)}</p>
          {personalEntries.length > 0 && (
            <div className="mt-10 rounded-card bg-white/10 p-6">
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
