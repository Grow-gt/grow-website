"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, donors, surveys } from "@/db";
import { countryOf, phoneOf } from "@/content/countries";
import { participationKeys, pillarKeys } from "@/content/survey";
import { hasLocale, type Locale } from "@/i18n/config";
import { getViewer, requireViewer } from "@/lib/portal";

/**
 * Acciones del portal del donante. Cada una vuelve a comprobar la sesión y
 * solo escribe la ficha y la encuesta del correo con el que se inició sesión.
 */

export type SurveyState = { error?: "generic" | "referralConsent" | "name" };

function langOf(fd: FormData): Locale {
  const l = String(fd.get("lang") ?? "es");
  return hasLocale(l) ? l : "es";
}

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const profileSchema = z.object({
  name: z.string().trim().min(2).max(160),
  country: z.string().nullable(),
  phone: z.string().nullable(),
});

const surveySchema = z.object({
  participation: z.array(z.enum(participationKeys as [string, ...string[]])),
  pillars: z.array(z.enum(pillarKeys as [string, ...string[]])),
  referralName: optional(160),
  referralContact: optional(160),
  referralConsent: z.boolean(),
  wantsContact: z.enum(["yes", "no", ""]).transform((v) => (v === "" ? null : v === "yes")),
  suggestions: optional(2000),
  recognitionConsent: z.boolean(),
});

/** Bienvenida: guarda el perfil del donante (nombre, país, teléfono, idioma) y la encuesta. */
export async function saveSurvey(_: SurveyState, fd: FormData): Promise<SurveyState> {
  const lang = langOf(fd);
  const viewer = await requireViewer(lang);
  const profile = profileSchema.safeParse({
    name: String(fd.get("name") ?? ""),
    country: countryOf(fd.get("country")),
    phone: phoneOf(fd),
  });
  if (!profile.success) return { error: "name" };
  const parsed = surveySchema.safeParse({
    participation: fd.getAll("participation").map(String),
    pillars: fd.getAll("pillars").map(String),
    referralName: String(fd.get("referralName") ?? ""),
    referralContact: String(fd.get("referralContact") ?? ""),
    referralConsent: fd.get("referralConsent") === "on",
    wantsContact: String(fd.get("wantsContact") ?? ""),
    suggestions: String(fd.get("suggestions") ?? ""),
    recognitionConsent: fd.get("recognitionConsent") === "on",
  });
  if (!parsed.success) return { error: "generic" };
  const data = parsed.data;
  // No guardamos datos de otra persona sin su permiso.
  if ((data.referralName || data.referralContact) && !data.referralConsent) return { error: "referralConsent" };

  const values = { ...data, skipped: false, updatedAt: new Date() };
  await db()
    .insert(surveys)
    .values({ email: viewer.email, ...values })
    .onConflictDoUpdate({ target: surveys.email, set: values });
  // El perfil y el permiso de agradecimientos los da el propio donante: se reflejan en su ficha.
  // El idioma es el de la página donde respondió (puede cambiarlo arriba antes de enviar).
  const donor = await db().query.donors.findFirst({ where: eq(donors.email, viewer.email) });
  if (donor) {
    await db()
      .update(donors)
      .set({
        ...profile.data,
        language: lang,
        recognitionConsent: data.recognitionConsent,
        onboardedAt: donor.onboardedAt ?? new Date(),
      })
      .where(eq(donors.id, donor.id));
  }
  redirect(`/${lang}/portal`);
}

/**
 * Cambia el idioma del portal (botón ES/EN del encabezado): lo guarda en la
 * ficha del donante, para que el portal, la memoria y los correos le lleguen así.
 */
export async function setLanguage(fd: FormData) {
  const to = langOf(fd);
  const from = String(fd.get("from") ?? "");
  // Solo rutas internas del portal o del panel, con el idioma al inicio.
  const path = /^\/(es|en)\/(portal|panel)(\/[\w\-/%]*)?$/.test(from) ? from.slice(3) : "/portal";
  const viewer = await getViewer();
  if (viewer) await db().update(donors).set({ language: to }).where(eq(donors.email, viewer.email));
  redirect(`/${to}${path}`);
}
