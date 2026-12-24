import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { PanelNav } from "./PanelNav";

export function PanelPage({ lang, active, title, children }: { lang: Locale; active: string; title: string; children: ReactNode }) {
  return (
    <div className="container-grow py-[clamp(32px,5vw,56px)]">
      <p className="eyebrow mb-2 text-teal">Panel del equipo</p>
      <h1 className="mb-6 font-display text-[clamp(32px,4vw,48px)] leading-none font-extrabold tracking-[-0.03em] text-purple">
        {title}
      </h1>
      <PanelNav lang={lang} active={active} />
      {children}
    </div>
  );
}

export const th = "px-4 py-3 font-bold";
export const td = "px-4 py-3 align-top";
