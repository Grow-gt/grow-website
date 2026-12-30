"use server";

import { randomBytes } from "node:crypto";
import { clerkClient } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  activities,
  currencies,
  db,
  donations,
  donors,
  inviteLinks,
  methods,
  surveys,
  type FundUse,
  type Photo,
  type Result,
} from "@/db";
import { countryOf, phoneOf } from "@/content/countries";
import { parseBulk } from "@/lib/bulk-donors";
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
  const activityId =
    kind === "activity" && z.uuid().safeParse(value).success ? value : null;
  const fund = kind === "fund" && value ? value.slice(0, 80) : null;
  return { activityId, fund };
}

/** Cómo se invita al portal: por correo (lo envía Clerk), con enlace para WhatsApp, o no. */
export type InviteMode = "email" | "whatsapp" | "none";
function inviteModeOf(fd: FormData): InviteMode {
  const v = String(fd.get("invite") ?? "");
  return v === "whatsapp" || v === "none" ? v : "email";
}

// El nombre es opcional: si el equipo solo precarga el correo, lo completa el donante al entrar.
const donorSchema = z.object({
  name: text(160).refine(
    (v) => v === "" || v.length >= 2,
    "Revisa el nombre (o déjalo vacío para que lo complete el donante).",
  ),
  // Opcional: un donante puede registrarse solo con WhatsApp.
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (v) => v === "" || z.email().safeParse(v).success,
      "Revisa el correo.",
    )
    .transform((v) => v || null),
  country: z.string().nullable(),
  phone: z.string().nullable(),
  notes: optional(),
  recognitionConsent: z.boolean(),
  language: z.enum(["es", "en"]),
});
type DonorInput = z.infer<typeof donorSchema>;

const hasPhone = (phone: string | null) =>
  (phone ?? "").replace(/\D/g, "").length >= 8;

/** El dato de contacto obligatorio depende de por dónde se invita. */
function contactError(
  mode: InviteMode,
  email: string | null,
  phone: string | null,
) {
  if (mode === "email" && !email)
    return "Para invitar por correo, escribe el correo.";
  if (mode === "whatsapp" && !hasPhone(phone))
    return "Para invitar por WhatsApp, escribe el número de teléfono con su código de país.";
  if (!email && !hasPhone(phone)) return "Escribe el correo o el teléfono.";
  return null;
}

/** Detalles comunes de un aporte (destino, medio, fecha). */
const donationDetailsSchema = z.object({
  destination: z.string(),
  currency: z.enum(currencies),
  method: z.enum(methods),
  receivedOn: z.iso.date("Revisa la fecha del aporte."),
});
const amountSchema = z.coerce
  .number()
  .positive("El monto debe ser mayor que cero.")
  .max(10_000_000);

type FirstDonation = {
  amount: string;
  currency: (typeof currencies)[number];
  method: (typeof methods)[number];
  receivedOn: string;
  activityId: string | null;
  fund: string | null;
};

async function siteOrigin() {
  return (
    (await headers()).get("origin") ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://www.growgt.org"
  );
}

/**
 * Crea la invitación de Clerk. Con `notify` la envía Clerk por correo; sin
 * `notify` devuelve el enlace para mandarlo nosotros (WhatsApp). Si la persona
 * ya tiene cuenta, el enlace es simplemente el de su portal.
 */
async function createInvitation(
  email: string,
  lang: Locale,
  notify: boolean,
): Promise<string> {
  const origin = await siteOrigin();
  const client = await clerkClient();
  if (!notify) {
    const { data: users } = await client.users.getUserList({
      emailAddress: [email],
      limit: 1,
    });
    if (users.length) return `${origin}/${lang}/portal`;
  }
  const inv = await client.invitations.createInvitation({
    emailAddress: email,
    // `lang` = idioma del donante: el enlace lo lleva al portal en su idioma.
    redirectUrl: `${origin}/${lang}/portal/registro`,
    ignoreExisting: true,
    notify,
  });
  return inv.url ?? `${origin}/${lang}/portal/ingresar`;
}

/** Enlace de WhatsApp con el mensaje de invitación, en el idioma del donante. */
async function whatsappLink(
  /** Invitación de Clerk; null si aún no tiene correo (el enlace abre la página para activarlo). */
  link: string | null,
  d: { id: string; name: string; phone: string | null; language: Locale },
) {
  // Enlace corto en nuestro dominio: se ve confiable y muestra la vista previa de Grow Together.
  const code = randomBytes(6).toString("base64url");
  await db().insert(inviteLinks).values({ code, url: link, donorId: d.id });
  const short = `${await siteOrigin()}/${d.language}/i/${code}`;
  const first = d.name.trim().split(/\s+/)[0] ?? "";
  const hi = first ? ` ${first.charAt(0).toUpperCase()}${first.slice(1)}` : "";
  const msg =
    d.language === "en"
      ? `Hi${hi}! Thank you for supporting Grow Together 💜 In your donor portal you can see your gift and our 2026 annual report:\n${short}`
      : `¡Hola${hi}! Gracias por apoyar a Grow Together 💜 En tu portal de donante puedes ver tu aporte y nuestra memoria anual 2026:\n${short}`;
  const digits = (d.phone ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits.length >= 8 ? digits : ""}?text=${encodeURIComponent(msg)}`;
}

type CreateResult = {
  status: "created" | "exists" | "inviteFailed";
  waLink?: string;
  name: string;
};

/** Crea el donante (y su aporte, si hay) e invita según `mode`. Lo usan el registro individual y la carga masiva. */
async function createDonorRecord(
  data: DonorInput,
  first: FirstDonation | null,
  mode: InviteMode,
): Promise<CreateResult> {
  // Sin correo, se identifica por el teléfono para no duplicarlo.
  const exists = data.email
    ? await db().query.donors.findFirst({ where: eq(donors.email, data.email) })
    : data.phone
      ? await db().query.donors.findFirst({
          where: eq(donors.phone, data.phone),
        })
      : undefined;
  if (exists) return { status: "exists", name: exists.name };
  const [created] = await db()
    .insert(donors)
    .values({ ...data, invitedAt: mode === "none" ? null : new Date() })
    .returning({ id: donors.id });
  if (first)
    await db()
      .insert(donations)
      .values({ ...first, donorId: created.id });
  if (mode === "none") return { status: "created", name: data.name };
  try {
    // Por correo siempre hay correo (lo exige contactError). Por WhatsApp puede no haberlo.
    const link = data.email
      ? await createInvitation(data.email, data.language, mode === "email")
      : null;
    return {
      status: "created",
      name: data.name,
      waLink:
        mode === "whatsapp"
          ? await whatsappLink(link, { ...data, id: created.id })
          : undefined,
    };
  } catch {
    await db()
      .update(donors)
      .set({ invitedAt: null })
      .where(eq(donors.id, created.id));
    return { status: "inviteFailed", name: data.name };
  }
}

export type DonorFormState = FormState & { waLink?: string; waName?: string };

export async function createDonor(
  _: DonorFormState,
  fd: FormData,
): Promise<DonorFormState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const mode = inviteModeOf(fd);
  const parsed = donorSchema.safeParse({
    name: fd.get("name") ?? "",
    email: fd.get("email") ?? "",
    country: countryOf(fd.get("country")),
    phone: phoneOf(fd),
    notes: fd.get("notes") ?? "",
    recognitionConsent: fd.get("recognitionConsent") === "on",
    language: fd.get("language") === "en" ? "en" : "es",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const data = parsed.data;
  const contact = contactError(mode, data.email, data.phone);
  if (contact) return { error: contact };

  // Aporte: solo si se escribió un monto.
  let first: FirstDonation | null = null;
  if (String(fd.get("amount") ?? "").trim()) {
    const amount = amountSchema.safeParse(fd.get("amount"));
    if (!amount.success) return { error: amount.error.issues[0]?.message };
    const d = donationDetailsSchema.safeParse(Object.fromEntries(fd));
    if (!d.success) return { error: d.error.issues[0]?.message };
    const { destination, ...rest } = d.data;
    const dest = parseDestination(destination);
    if (!dest.activityId && !dest.fund)
      return { error: "Elige a qué actividad o fondo va el aporte." };
    first = { ...rest, ...dest, amount: amount.data.toFixed(2) };
  }

  const r = await createDonorRecord(data, first, mode);
  revalidatePath(`/${lang}/panel`, "layout");
  if (r.status === "exists")
    return {
      error: data.email
        ? "Ya existe un donante con ese correo."
        : "Ya existe un donante con ese teléfono.",
    };
  if (r.status === "inviteFailed")
    return {
      error:
        "Donante guardado, pero no se pudo crear la invitación. Inténtalo de nuevo desde la lista.",
    };
  const parts = [
    "Donante guardado",
    first ? "con su aporte" : "",
    mode === "email" ? "e invitación enviada por correo" : "",
  ].filter(Boolean);
  return {
    ok: `${parts.join(" ")}.`,
    waLink: r.waLink,
    waName: data.name || data.email || data.phone || "",
  };
}

// ── Carga masiva ─────────────────────────────────────────────────────────────

export type BulkRow = {
  line: number;
  /** Correo o, si no hay, teléfono. */
  email: string;
  name: string;
  result: string;
  waLink?: string;
};
export type BulkState = { error?: string; rows?: BulkRow[]; summary?: string };

export async function importDonors(
  _: BulkState,
  fd: FormData,
): Promise<BulkState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const mode = inviteModeOf(fd);

  // Texto pegado desde Excel / Google Sheets, o un archivo .csv.
  let raw = String(fd.get("rows") ?? "");
  const file = fd.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > 500_000)
      return { error: "El archivo es demasiado grande (máximo 500 KB)." };
    raw = await file.text();
  }
  const { rows, errors } = parseBulk(raw);
  if (!rows.length && !errors.length)
    return { error: "Pega las filas o elige un archivo .csv." };
  if (rows.length > 200) return { error: "Máximo 200 filas por carga." };

  const details = donationDetailsSchema.safeParse({
    ...Object.fromEntries(fd),
    currency: "GTQ",
  });
  if (!details.success) return { error: details.error.issues[0]?.message };
  const dest = parseDestination(details.data.destination);
  const needsDest = rows.some((r) => r.amount !== null);
  if (needsDest && !dest.activityId && !dest.fund)
    return { error: "Elige a qué actividad o fondo van los aportes." };

  const out: BulkRow[] = errors.map((e) => ({
    line: e.line,
    email: e.email,
    name: "",
    result: `⚠️ ${e.error}`,
  }));
  let created = 0;
  for (const r of rows) {
    const contact = contactError(mode, r.email, r.phone);
    if (contact) {
      out.push({
        line: r.line,
        email: r.email ?? r.phone ?? "",
        name: r.name,
        result: `⚠️ ${contact}`,
      });
      continue;
    }
    const first: FirstDonation | null =
      r.amount === null
        ? null
        : {
            amount: r.amount.toFixed(2),
            currency: r.currency,
            method: details.data.method,
            receivedOn: details.data.receivedOn,
            ...dest,
          };
    const res = await createDonorRecord(
      {
        name: r.name,
        email: r.email,
        phone: r.phone,
        country: null,
        notes: null,
        recognitionConsent: false,
        language: r.language,
      },
      first,
      mode,
    );
    if (res.status === "created") created++;
    out.push({
      line: r.line,
      email: r.email ?? r.phone ?? "",
      name: r.name,
      waLink: res.waLink,
      result:
        res.status === "exists"
          ? "Ya existía: no se cambió nada"
          : res.status === "inviteFailed"
            ? "⚠️ Guardado, pero falló la invitación"
            : [
                first ? "Guardado con aporte" : "Guardado",
                mode === "email" ? "· invitación enviada" : "",
              ].join(" "),
    });
  }
  out.sort((a, b) => a.line - b.line);
  revalidatePath(`/${lang}/panel`, "layout");
  return {
    rows: out,
    summary: `${created} donante(s) nuevo(s) de ${rows.length + errors.length} fila(s).`,
  };
}

export async function toggleRecognition(fd: FormData) {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const donor = await db().query.donors.findFirst({ where: eq(donors.id, id) });
  if (!donor) return;
  await db()
    .update(donors)
    .set({ recognitionConsent: !donor.recognitionConsent })
    .where(eq(donors.id, id));
  revalidatePath(`/${lang}/panel`, "layout");
}

/** Cambia el idioma del donante (portal, memoria y mensajes de invitación). */
export async function setDonorLanguage(fd: FormData) {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const language = fd.get("language") === "en" ? "en" : "es";
  await db().update(donors).set({ language }).where(eq(donors.id, id));
  revalidatePath(`/${lang}/panel`, "layout");
}

/**
 * Elimina al donante con sus donaciones, enlaces de invitación y encuesta, y
 * le quita el acceso al portal (invitaciones pendientes y cuenta de Clerk).
 * Nunca se puede eliminar a alguien del equipo.
 */
export async function deleteDonor(fd: FormData) {
  const lang = langOf(fd);
  const admin = await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const donor = await db().query.donors.findFirst({ where: eq(donors.id, id) });
  if (!donor) return;
  const team = (process.env.ADMIN_EMAILS ?? "")
    .toLowerCase()
    .split(",")
    .map((e) => e.trim());
  if (
    donor.email &&
    (team.includes(donor.email) || donor.email === admin.email)
  )
    return;

  // Donaciones e invite_links se borran en cascada.
  await db().delete(donors).where(eq(donors.id, id));
  if (!donor.email) return revalidatePath(`/${lang}/panel`, "layout");
  const email = donor.email;
  await db().delete(surveys).where(eq(surveys.email, email));
  try {
    const client = await clerkClient();
    const { data: invs } = await client.invitations.getInvitationList({
      status: "pending",
      query: email,
    });
    for (const inv of invs)
      if (inv.emailAddress.toLowerCase() === email)
        await client.invitations.revokeInvitation(inv.id);
    const { data: users } = await client.users.getUserList({
      emailAddress: [email],
    });
    for (const u of users) await client.users.deleteUser(u.id);
  } catch {
    // Si Clerk falla, el donante ya no existe en la base: sin ficha no ve aportes ni informes.
  }
  revalidatePath(`/${lang}/panel`, "layout");
}

export async function inviteDonor(fd: FormData) {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const donor = await db().query.donors.findFirst({ where: eq(donors.id, id) });
  if (!donor?.email) return;
  await createInvitation(donor.email, donor.language, true);
  await db()
    .update(donors)
    .set({ invitedAt: new Date() })
    .where(eq(donors.id, id));
  revalidatePath(`/${lang}/panel`, "layout");
}

/** Genera un enlace de invitación nuevo para mandarlo por WhatsApp (desde la lista). */
export type WaState = { waLink?: string; error?: string };
export async function whatsappInvite(
  _: WaState,
  fd: FormData,
): Promise<WaState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const id = z.uuid().parse(fd.get("id"));
  const donor = await db().query.donors.findFirst({ where: eq(donors.id, id) });
  if (!donor) return { error: "No encontramos al donante." };
  try {
    const link = donor.email
      ? await createInvitation(donor.email, donor.language, false)
      : null;
    await db()
      .update(donors)
      .set({ invitedAt: new Date() })
      .where(eq(donors.id, id));
    revalidatePath(`/${lang}/panel`, "layout");
    return { waLink: await whatsappLink(link, donor) };
  } catch {
    return { error: "No se pudo crear el enlace." };
  }
}

// ── Donaciones ───────────────────────────────────────────────────────────────

const donationSchema = z.object({
  donorId: z.uuid("Elige un donante."),
  destination: z.string(),
  amount: z.coerce
    .number()
    .positive("El monto debe ser mayor que cero.")
    .max(10_000_000),
  currency: z.enum(currencies),
  method: z.enum(methods),
  receivedOn: z.iso.date("Revisa la fecha."),
  reference: optional(120),
  notes: optional(),
});

export async function createDonation(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const lang = langOf(fd);
  await requireAdmin(lang);
  const parsed = donationSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { destination, amount, ...data } = parsed.data;

  const { activityId, fund } = parseDestination(destination);
  if (!activityId && !fund)
    return { error: "Elige a qué actividad o fondo va la donación." };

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
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "El enlace solo puede tener minúsculas, números y guiones.",
    ),
  date: z.iso.date("Revisa la fecha."),
  place: text(160).min(2, "Escribe el lugar."),
  summary: text(400),
  story: text(20000),
  published: z.boolean(),
});

export async function saveActivity(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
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
    .filter(
      ([src]) => src && (src.startsWith("/") || src.startsWith("https://")),
    )
    .map(([src, alt = ""]) => ({ src, alt }));
  const results: Result[] = lines(fd.get("results"))
    .filter(([label, value]) => label && value)
    .map(([label, value]) => ({ label, value }));
  const fundUses: FundUse[] = [];
  for (const [concept, amount, currency = "GTQ"] of lines(fd.get("fundUses"))) {
    const n = Number(String(amount).replace(/[^\d.]/g, ""));
    const cur = currency.toUpperCase();
    if (
      !concept ||
      !Number.isFinite(n) ||
      !(currencies as readonly string[]).includes(cur)
    ) {
      return {
        error: `Revisa la línea de fondos «${concept || "…"}»: usa «concepto | monto | GTQ o USD».`,
      };
    }
    fundUses.push({ concept, amount: n, currency: cur as FundUse["currency"] });
  }

  const values = {
    ...parsed.data,
    photos,
    results,
    fundUses,
    updatedAt: new Date(),
  };
  const clash = await db().query.activities.findFirst({
    where: eq(activities.slug, values.slug),
  });
  if (clash && clash.id !== id)
    return { error: "Ya hay otra actividad con ese enlace." };

  let savedId = id;
  if (id) {
    await db().update(activities).set(values).where(eq(activities.id, id));
  } else {
    const [row] = await db()
      .insert(activities)
      .values(values)
      .returning({ id: activities.id });
    savedId = row.id;
  }
  revalidatePath(`/${lang}/panel`, "layout");
  revalidatePath(`/${lang}/portal`, "layout");
  if (!id) redirect(`/${lang}/panel/actividades/${savedId}?ok=1`);
  return { ok: "Informe guardado." };
}
