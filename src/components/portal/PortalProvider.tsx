import { ClerkProvider } from "@clerk/nextjs";
import { esES } from "@clerk/localizations";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";

/**
 * Clerk solo envuelve el portal y el panel: el resto del sitio sigue estático
 * y sin el JavaScript de Clerk. Colores y tipografía de la marca.
 */
export function PortalProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <ClerkProvider
      localization={lang === "es" ? esES : undefined}
      signInUrl={`/${lang}/portal/ingresar`}
      signUpUrl={`/${lang}/portal/registro`}
      afterSignOutUrl={`/${lang}`}
      appearance={{
        variables: {
          colorPrimary: "#46074F",
          colorForeground: "#2A0A30",
          colorMutedForeground: "#5C3466",
          fontFamily: "var(--font-figtree), sans-serif",
          borderRadius: "14px",
        },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
