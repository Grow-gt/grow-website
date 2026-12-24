"use client";

import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";

type NavLink = { href: string; label: string };

function Links({ links, active }: { links: NavLink[]; active?: string }) {
  return links.map((l) => {
    const on = active === l.href || (!!active && l.href.endsWith("/panel") && active.startsWith(l.href));
    return (
      <Link
        key={l.href}
        href={l.href}
        className={`rounded-full px-4 py-2 text-[15px] font-bold transition-colors ${
          on ? "bg-purple !text-white" : "bg-lilac !text-purple hover:bg-border"
        }`}
      >
        {l.label}
      </Link>
    );
  });
}

/** Lee la URL para resaltar la sección activa (va dentro de Suspense). */
function ActiveLinks({ links }: { links: NavLink[] }) {
  return <Links links={links} active={usePathname()} />;
}

/** Encabezado del portal y del panel: logo, secciones y menú de la cuenta. */
export function PortalHeader({ lang, t, isAdmin }: { lang: Locale; t: Dictionary["portal"]["nav"]; isAdmin: boolean }) {
  const links: NavLink[] = [
    { href: `/${lang}/portal`, label: t.home },
    ...(isAdmin ? [{ href: `/${lang}/panel`, label: t.panel }] : []),
  ];
  return (
    <header className="border-b border-border bg-white print:hidden">
      <div className="container-grow flex items-center justify-between gap-4 py-4">
        <div className="flex items-center gap-5">
          <a href={`/${lang}`} aria-label={t.site} className="flex shrink-0">
            <Image src="/brand/logo.png" alt="Grow Together (GROW)" width={1275} height={522} className="h-8 w-auto" />
          </a>
          <span className="hidden text-sm font-bold tracking-[0.14em] text-teal uppercase sm:inline">{t.title}</span>
        </div>
        <nav className="flex items-center gap-2">
          <Suspense fallback={<Links links={links} />}>
            <ActiveLinks links={links} />
          </Suspense>
          <div className="ml-2 flex h-9 w-9 items-center justify-center">
            <UserButton />
          </div>
        </nav>
      </div>
    </header>
  );
}
