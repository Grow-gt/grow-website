import Link from "next/link";
import type { Locale } from "@/i18n/config";

const items = [
  { href: "", label: "Resumen" },
  { href: "/donantes", label: "Donantes" },
  { href: "/donaciones", label: "Donaciones" },
  { href: "/actividades", label: "Actividades e informes" },
  { href: "/encuestas", label: "Encuestas" },
];

/** Pestañas del panel del equipo. */
export function PanelNav({ lang, active }: { lang: Locale; active: string }) {
  return (
    <nav className="mb-8 flex flex-wrap gap-2" aria-label="Secciones del panel">
      {items.map((i) => (
        <Link
          key={i.href}
          href={`/${lang}/panel${i.href}`}
          className={`rounded-full px-5 py-2.5 text-[15px] font-bold ${
            active === i.href ? "bg-purple !text-white" : "bg-lilac !text-purple hover:bg-border"
          }`}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

/** Fondos posibles cuando una donación no va a una actividad concreta. */
export const funds = ["Fondo general", "Mamás que emprenden (fondo rotativo)", "Campaña navideña"];
