import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PortalShell } from "@/components/portal/PortalShell";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

// Área privada: nunca se indexa.
export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]/panel">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { portal } = await getDictionary(lang);
  return {
    title: `Panel del equipo · Grow Together`,
    description: portal.meta.description,
    robots: { index: false, follow: false },
  };
}

export default async function Layout({
  children,
  params,
}: LayoutProps<"/[lang]/panel">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <PortalShell lang={lang}>{children}</PortalShell>;
}
