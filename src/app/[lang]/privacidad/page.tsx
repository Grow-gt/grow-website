import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/components/Brand";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Sections";
import { privacy as p } from "@/content/privacy";
import { hasLocale, indexableLocales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

// Aviso de privacidad. Misma ruta en ambos idiomas.
export async function generateMetadata({ params }: PageProps<"/[lang]/privacidad">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const languages: Record<string, string> = Object.fromEntries(indexableLocales.map((l) => [l, `/${l}/privacidad`]));
  languages["x-default"] = "/es/privacidad";
  return {
    title: p.meta.title[lang],
    description: p.meta.description[lang],
    alternates: { canonical: `/${lang}/privacidad`, languages },
    openGraph: { type: "website", siteName: "Grow Together", url: `/${lang}/privacidad`, locale: ogLocale[lang] },
  };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacidad">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = (x: { es: string; en: string }) => x[lang];

  return (
    <>
      <Header lang={lang} nav={dict.nav} cta={dict.header.cta} portal={dict.header.portal} a11y={dict.a11y} />
      <main className="container-grow max-w-[820px] py-[clamp(48px,7vw,96px)]">
        <p className="eyebrow mb-3.5 text-teal">{t(p.eyebrow)}</p>
        <h1 className="h2-display text-purple">{t(p.title)}</h1>
        <p className="mt-3 text-[15px] text-purple-muted">{t(p.updated)}</p>
        <p className="mt-6 text-[19px] leading-relaxed text-pretty text-purple-muted">{brand(t(p.intro))}</p>
        <div className="mt-10 flex flex-col gap-4">
          {p.sections.map((s) => (
            <section key={s.title.es} className="rounded-card bg-lilac p-[clamp(24px,3vw,32px)]">
              <h2 className="font-display text-[24px] leading-tight font-extrabold text-purple">{t(s.title)}</h2>
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-[16px] leading-relaxed text-ink marker:text-teal">
                {s.items.map((it) => (
                  <li key={it.es}>{brand(t(it))}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-8 font-bold text-purple">
          {t(p.contact).replace("info@growgt.org.", "")}
          <a href="mailto:info@growgt.org" className="!text-purple underline underline-offset-4">
            info@growgt.org
          </a>
          .
        </p>
      </main>
      <Footer t={dict.footer} lang={lang} />
    </>
  );
}
