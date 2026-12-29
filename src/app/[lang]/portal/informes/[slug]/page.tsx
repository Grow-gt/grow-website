import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/portal/PortalShell";
import { Report } from "@/components/portal/Report";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getReport, requireDonorReady } from "@/lib/portal";

export default function Page({ params }: PageProps<"/[lang]/portal/informes/[slug]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/[lang]/portal/informes/[slug]">, "params">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  await requireDonorReady(lang, `/portal/informes/${encodeURIComponent(slug)}`);
  const [{ portal: t }, data] = await Promise.all([getDictionary(lang), getReport(lang, slug)]);
  if (!data) {
    return (
      <div className="container-grow py-20">
        <p className="font-display text-2xl font-extrabold text-purple">{t.report.notFound}</p>
        <Link href={`/${lang}/portal`} className="mt-4 inline-block font-bold underline">
          {t.report.back}
        </Link>
      </div>
    );
  }
  return (
    <>
      <div className="container-grow pt-8 print:hidden">
        <Link href={`/${lang}/portal`} className="text-[15px] font-bold !text-purple">
          ← {t.report.back}
        </Link>
      </div>
      <Report data={data} lang={lang} t={t} />
    </>
  );
}
