// TEMPORAL — solo para revisar el PDF en local. No se versiona.
import { Memoria } from "@/components/portal/Memoria";
import { hasLocale } from "@/i18n/config";
export default async function Page({ params }: PageProps<"/[lang]/memoria-preview">) {
  const { lang } = await params;
  return <Memoria lang={hasLocale(lang) ? lang : "es"} personal={{ GTQ: 1000 }} />;
}
