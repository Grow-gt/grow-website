"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { activities, currencies, db, donations, donors, methods, type FundUse, type Photo, type Result } from "@/db";
import { countryOf, phoneOf } from "@/content/countries";
import { hasLocale, type Locale } from "@/i18n/config";
import { requireAdmin } from "@/lib/portal";

/**
 * Acciones del panel del equipo. Cada una vuelve a comprobar que quien la
 * ejecuta es administrador: nunca se confía en que el formulario venga del panel.
 */

export type FormState = { error?: string; ok?: string };

function langOf(fd: FormData): Locale {
  const l = String(fd.get("lang") ?? "es");
  return hasLocale(l) ? l : "es";
}

const text = (max = 2000) => z.string().trim().max(max);
const optional = (max = 2000) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

// ── Donantes ─────────────────────────────────────────────────────────────────

/** Destino de una donación: "activity:<uuid>" o "fund:<nombre>". */
function parseDestination(destination: string) {
  const [kind, ...rest] = destination.split(":");
  const value = rest.join(":").trim();
  const activityId = kind === "activity" && z.uuid().safeParse(value).success ? value : null;
  const fund = kind === "fund" && value ? value.slice(0, 80) : null;
  return { activityId, fund };
}

// El nombre es opcional: si el equipo solo precarga el correo, lo completa el donante al entrar.
const donorSchema = z.object({
  name: text(160),
  email: z.email("Revisa el correo.").transform((v) => v.toLowerCase()),
  country: z.string().nullable(),
  phone: z.string().nullable(),
  notes: optional(),
  recognitionConsent: z.boolean(),
  language: z.enum(["es", "en"]),
  invite: z.boolean(),
});

/** Primer aporte opcional al registrar al donante (precarga). */
const firstDonationSchema = z.object({
  destination: z.string(),
  amount: z.coerce.number().positive("El monto debe ser mayor que cero.").max(10_000_000),
  currency: z.enum(currencies),
  method: z.enum(methods),
  receivedOn: z.iso.date("Revisa la fecha del aporte."),
});

async function sendInvitation(email: string, lang: Locale) {
  // `lang` = idioma del donante: el enlace lo lleva al portal en su idioma.
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://growgt.org";
  const client = await clerkClient();
  await client.invitations.createInvitation({
    emailAddress: email,
    redirectUrl: `${origin}/${lang}/portal/registro`,
    ignoreExisting: true,
    notify: true,
  });
}

export async function createDonor(_: FormState, fd: FormData): Promise<FormState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const parsed = donorSchema.safeParse({
    name: fd.get("name") ?? "",
    email: fd.get("email") ?? "",
    country: countryOf(fd.get("country")),
    phone: phoneOf(fd),
    notes: fd.get("notes") ?? "",
    recognitionConsent: fd.get("recognitionConsent") === "on",
    language: fd.get("language") === "en" ? "en" : "es",
    invite: fd.get("invite") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { invite, ...data } = parsed.data;

  if (data.name && data.name.length < 2) return { error: "Revisa el nombre (o déjalo vacío para que lo complete el donante)." };

  // Aporte opcional: solo si se escribió un monto.
  let first: (Omit<z.infer<typeof firstDonationSchema>, "destination" | "amount"> & {
    amount: string;
    activityId: string | null;
    fund: string | null;
  }) | null = null;
  if (String(fd.get("amount") ?? "").trim()) {
    const d = firstDonationSchema.safeParse({
      destination: fd.get("destination") ?? "",
      amount: fd.get("amount"),
      currency: fd.get("currency"),
      method: fd.get("method"),
      receivedOn: fd.get("receivedOn"),
    });
    if (!d.success) return { error: d.error.issues[0]?.message };
    const { destination, amount, ...rest } = d.data;
    const dest = parseDestination(destination);
    if (!dest.activityId && !dest.fund) return { error: "Elige a qué actividad o fondo va el aporte." };
    first = { ...rest, ...dest, amount: amount.toFixed(2) };
  }

  const exists = await db().query.donors.findFirst({ where: eq(donors.email, data.email) });
  if (exists) return { error: "Ya existe un donante con ese correo." };

  const [created] = await db()
    .insert(donors)
    .values({ ...data, invitedAt: invite ? new Date() : null })
    .returning({ id: donors.id });
  if (first) await db().insert(donations).values({ ...first, donorId: created.id });
  if (invite) {
    try {
      await sendInvitation(data.email, data.language);
    } catch {
      revalidatePath(`/${lang}/panel`, "layout");
      return { error: "Donante guardado, pero no se pudo enviar la invitación. Inténtalo de nuevo desde la lista." };
    }
  }
  revalidatePath(`/${lang}/panel`, "layout");
  const parts = ["Donante guardado", first ? "con su aporte" : "", invite ? "e invitación enviada" : ""].filter(Boolean);
  return { ok: `${parts.join(" ")}.` };
}

export async function toggleRecognition(fd: FormData) {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const donor = await db().query.donors.findFirst({ where: eq(donors.id, id) });
  if (!donor) return;
  await db().update(donors).set({ recognitionConsent: !donor.recognitionConsent }).where(eq(donors.id, id));
  revalidatePath(`/${lang}/panel`, "layout");
}

export async function inviteDonor(fd: FormData) {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const donor = await db().query.donors.findFirst({ where: eq(donors.id, id) });
  if (!donor) return;
  await sendInvitation(donor.email, donor.language);
  await db().update(donors).set({ invitedAt: new Date() }).where(eq(donors.id, id));
  revalidatePath(`/${lang}/panel`, "layout");
}

// ── Donaciones ───────────────────────────────────────────────────────────────

const donationSchema = z.object({
  donorId: z.uuid("Elige un donante."),
  destination: z.string(),
  amount: z.coerce.number().positive("El monto debe ser mayor que cero.").max(10_000_000),
  currency: z.enum(currencies),
  method: z.enum(methods),
  receivedOn: z.iso.date("Revisa la fecha."),
  reference: optional(120),
  notes: optional(),
});

export async function createDonation(_: FormState, fd: FormData): Promise<FormState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const parsed = donationSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { destination, amount, ...data } = parsed.data;

  const { activityId, fund } = parseDestination(destination);
  if (!activityId && !fund) return { error: "Elige a qué actividad o fondo va la donación." };

  await db()
    .insert(donations)
    .values({ ...data, amount: amount.toFixed(2), activityId, fund });
  revalidatePath(`/${lang}/panel`, "layout");
  return { ok: "Donación registrada." };
}

export async function deleteDonation(fd: FormData) {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  await db().delete(donations).where(eq(donations.id, id));
  revalidatePath(`/${lang}/panel`, "layout");
}

// ── Actividades e informes ───────────────────────────────────────────────────

/** Una entrada por línea, campos separados por «|». */
function lines(raw: FormDataEntryValue | null) {
  return String(raw ?? "")
    .split("\n")
    .map((l) => l.split("|").map((p) => p.trim()))
    .filter((parts) => parts.some(Boolean));
}

const activitySchema = z.object({
  title: text(160).min(3, "Escribe el título."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "El enlace solo puede tener minúsculas, números y guiones."),
  date: z.iso.date("Revisa la fecha."),
  place: text(160).min(2, "Escribe el lugar."),
  summary: text(400),
  story: text(20000),
  published: z.boolean(),
});

export async function saveActivity(_: FormState, fd: FormData): Promise<FormState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = String(fd.get("id") ?? "");
  const parsed = activitySchema.safeParse({
    title: fd.get("title") ?? "",
    slug: fd.get("slug") ?? "",
    date: fd.get("date") ?? "",
    place: fd.get("place") ?? "",
    summary: fd.get("summary") ?? "",
    story: fd.get("story") ?? "",
    published: fd.get("published") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const photos: Photo[] = lines(fd.get("photos"))
    .filter(([src]) => src && (src.startsWith("/") || src.startsWith("https://")))
    .map(([src, alt = ""]) => ({ src, alt }));
  const results: Result[] = lines(fd.get("results"))
    .filter(([label, value]) => label && value)
    .map(([label, value]) => ({ label, value }));
  const fundUses: FundUse[] = [];
  for (const [concept, amount, currency = "GTQ"] of lines(fd.get("fundUses"))) {
    const n = Number(String(amount).replace(/[^\d.]/g, ""));
    const cur = currency.toUpperCase();
    if (!concept || !Number.isFinite(n) || !(currencies as readonly string[]).includes(cur)) {
      return { error: `Revisa la línea de fondos «${concept || "…"}»: usa «concepto | monto | GTQ o USD».` };
    }
    fundUses.push({ concept, amount: n, currency: cur as FundUse["currency"] });
  }

  const values = { ...parsed.data, photos, results, fundUses, updatedAt: new Date() };
  const clash = await db().query.activities.findFirst({ where: eq(activities.slug, values.slug) });
  if (clash && clash.id !== id) return { error: "Ya hay otra actividad con ese enlace." };

  let savedId = id;
  if (id) {
    await db().update(activities).set(values).where(eq(activities.id, id));
  } else {
    const [row] = await db().insert(activities).values(values).returning({ id: activities.id });
    savedId = row.id;
  }
  revalidatePath(`/${lang}/panel`, "layout");
  revalidatePath(`/${lang}/portal`, "layout");
  if (!id) redirect(`/${lang}/panel/actividades/${savedId}?ok=1`);
  return { ok: "Informe guardado." };
}
