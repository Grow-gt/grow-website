import { Suspense, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getViewer } from "@/lib/portal";
import { PortalHeader } from "./PortalHeader";
import { PortalProvider } from "./PortalProvider";

async function HeaderWithRole({ lang }: { lang: Locale }) {
  const [viewer, dict] = await Promise.all([getViewer(), getDictionary(lang)]);
  return <PortalHeader lang={lang} t={dict.portal.nav} isAdmin={!!viewer?.isAdmin} />;
}

/** Estructura común del portal y del panel. */
export async function PortalShell({ lang, children }: { lang: Locale; children: ReactNode }) {
  const dict = await getDictionary(lang);
  return (
    <PortalProvider lang={lang}>
      <Suspense fallback={<PortalHeader lang={lang} t={dict.portal.nav} isAdmin={false} />}>
        <HeaderWithRole lang={lang} />
      </Suspense>
      <main className="min-h-[75vh] bg-white">{children}</main>
      <footer className="border-t border-border py-8 text-center text-[13px] text-purple-muted print:hidden">
        © 2026 Grow Together · Guatemala ·{" "}
        <a href={`/${lang}`} className="font-bold !text-purple">
          growgt.org
        </a>
      </footer>
    </PortalProvider>
  );
}

/** Spinner discreto mientras se lee la sesión. */
export function Loading() {
  return (
    <div className="container-grow flex min-h-[50vh] items-center justify-center" aria-busy="true">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-lilac border-t-purple" />
    </div>
  );
}
