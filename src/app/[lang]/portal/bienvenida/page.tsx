import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/portal/PortalShell";
import { SurveyForm } from "@/components/portal/SurveyForm";
import { surveyText as s } from "@/content/survey";
import { hasLocale } from "@/i18n/config";
import { getMySurvey } from "@/lib/portal";

// Encuesta de bienvenida: se abre sola la primera vez que un donante entra.
// También sirve para editar las respuestas más adelante.
export default function Page({ params }: PageProps<"/[lang]/portal/bienvenida">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/[lang]/portal/bienvenida">, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { survey } = await getMySurvey(lang);
  const initial = survey && !survey.skipped ? survey : null;
  return (
    <div className="container-grow max-w-[760px] py-[clamp(40px,6vw,72px)]">
      <p className="eyebrow mb-3 text-teal">{s.eyebrow[lang]}</p>
      <h1 className="h2-display text-purple">{s.title[lang]}</h1>
      <p className="mt-4 text-[19px] text-purple-muted">{s.intro[lang]}</p>
      <p className="mt-1 mb-8 text-[15px] text-purple-muted">{s.optional[lang]}</p>
      <SurveyForm lang={lang} initial={initial} />
    </div>
  );
}
