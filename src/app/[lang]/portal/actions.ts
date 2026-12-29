"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, donors, surveys } from "@/db";
import { participationKeys, pillarKeys } from "@/content/survey";
import { hasLocale, type Locale } from "@/i18n/config";
import { requireViewer } from "@/lib/portal";

/**
 * Acciones del portal del donante. Cada una vuelve a comprobar la sesión y
 * solo escribe la encuesta del correo con el que se inició sesión.
 */

export type SurveyState = { error?: "generic" | "referralConsent" };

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

export async function saveSurvey(_: SurveyState, fd: FormData): Promise<SurveyState> {
  const lang = langOf(fd);
  const viewer = await requireViewer(lang);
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
  // El permiso de agradecimientos lo da el propio donante: se refleja en su ficha.
  await db().update(donors).set({ recognitionConsent: data.recognitionConsent }).where(eq(donors.email, viewer.email));
  redirect(`/${lang}/portal`);
}

/** «Ahora no»: no se vuelve a abrir sola; queda un recordatorio en el portal. */
export async function skipSurvey(fd: FormData) {
  const lang = langOf(fd);
  const viewer = await requireViewer(lang);
  await db().insert(surveys).values({ email: viewer.email, skipped: true }).onConflictDoNothing({ target: surveys.email });
  redirect(`/${lang}/portal`);
}
