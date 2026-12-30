import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { activities, db, donations, donors, surveys, type Currency } from "@/db";
import type { Locale } from "@/i18n/config";

/**
 * Capa de acceso a datos del portal (patrón DAL de Next.js): cada función
 * vuelve a comprobar la sesión. Ningún dato sale de aquí sin autorización.
 */

export type Viewer = { userId: string; email: string; name: string; isAdmin: boolean };

/** Correos con acceso al panel del equipo (variable ADMIN_EMAILS, separados por coma). */
function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function getViewer(): Promise<Viewer | null> {
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase() ?? "";
  if (!email) return null;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  return { userId, email, name, isAdmin: adminEmails().includes(email) };
}

export async function requireViewer(lang: Locale): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/${lang}/portal/ingresar`);
  return viewer;
}

export async function requireAdmin(lang: Locale): Promise<Viewer> {
  const viewer = await requireViewer(lang);
  if (!viewer.isAdmin) redirect(`/${lang}/portal`);
  return viewer;
}

export type Totals = Partial<Record<Currency, number>>;

function sumByCurrency(rows: { amount: string; currency: Currency }[]): Totals {
  const totals: Totals = {};
  for (const r of rows) totals[r.currency] = (totals[r.currency] ?? 0) + Number(r.amount);
  return totals;
}

// ── Encuesta de bienvenida ───────────────────────────────────────────────────

/** Ficha de donante y encuesta de quien tiene la sesión abierta (para la bienvenida). */
export async function getOnboarding(lang: Locale) {
  const viewer = await requireViewer(lang);
  const [donor, survey] = await Promise.all([
    db().query.donors.findFirst({ where: eq(donors.email, viewer.email) }),
    db().query.surveys.findFirst({ where: eq(surveys.email, viewer.email) }),
  ]);
  return { viewer, donor: donor ?? null, survey: survey ?? null };
}

/**
 * Para las páginas del donante (no del equipo):
 * 1. Las muestra en el idioma que eligió (si entra por /es y prefiere inglés, va a /en).
 * 2. Mientras no complete su perfil y la encuesta, lo lleva a la bienvenida.
 * `path` es la ruta sin idioma, p. ej. "/portal/memoria/2026".
 */
export async function requireDonorReady(lang: Locale, path: string): Promise<Viewer> {
  const { viewer, donor, survey } = await getOnboarding(lang);
  if (viewer.isAdmin) return viewer;
  if (donor && donor.language !== lang) redirect(`/${donor.language}${path}`);
  const done = survey && !survey.skipped && (!donor || donor.onboardedAt);
  if (!done) redirect(`/${lang}/portal/bienvenida`);
  return viewer;
}

/** Todas las respuestas, con el nombre del donante si el correo está registrado (solo equipo). */
export async function listSurveys(lang: Locale) {
  await requireAdmin(lang);
  const [rows, people] = await Promise.all([
    db().query.surveys.findMany({ orderBy: [desc(surveys.updatedAt)] }),
    db().query.donors.findMany({ columns: { email: true, name: true } }),
  ]);
  const names = new Map(people.map((p) => [p.email, p.name]));
  return rows.map((r) => ({ ...r, donorName: names.get(r.email) || null }));
}

// ── Donante ──────────────────────────────────────────────────────────────────

/** Panel del donante: sus aportes y los informes publicados de lo que financió. */
export async function getDonorDashboard(lang: Locale) {
  const viewer = await requireViewer(lang);
  const donor = await db().query.donors.findFirst({ where: eq(donors.email, viewer.email) });
  if (!donor) return { viewer, donor: null, donations: [], totals: {}, reports: [] };

  const rows = await db().query.donations.findMany({
    where: eq(donations.donorId, donor.id),
    orderBy: [desc(donations.receivedOn)],
    with: { activity: { columns: { slug: true, title: true, published: true } } },
  });

  const activityIds = [...new Set(rows.map((r) => r.activityId).filter((x): x is string => !!x))];
  const reports = activityIds.length
    ? await db().query.activities.findMany({
        where: and(inArray(activities.id, activityIds), eq(activities.published, true)),
        orderBy: [desc(activities.date)],
        columns: { slug: true, title: true, date: true, place: true, summary: true, photos: true },
      })
    : [];

  return { viewer, donor, donations: rows, totals: sumByCurrency(rows), reports };
}

/**
 * Informe de una actividad para quien lo ve: un donante solo si aportó a esa
 * actividad (y está publicado); el equipo, siempre (también borradores).
 */
export async function getReport(lang: Locale, slug: string) {
  const viewer = await requireViewer(lang);
  const activity = await db().query.activities.findFirst({ where: eq(activities.slug, slug) });
  if (!activity) return null;

  const donor = await db().query.donors.findFirst({ where: eq(donors.email, viewer.email) });
  const mine = donor
    ? await db().query.donations.findMany({
        where: and(eq(donations.donorId, donor.id), eq(donations.activityId, activity.id)),
        orderBy: [asc(donations.receivedOn)],
      })
    : [];

  const allowed = viewer.isAdmin || (activity.published && mine.length > 0);
  if (!allowed) return null;

  const [raised] = await db()
    .select({ count: sql<number>`count(distinct ${donations.donorId})::int` })
    .from(donations)
    .where(eq(donations.activityId, activity.id));
  const raisedRows = await db()
    .select({ amount: donations.amount, currency: donations.currency })
    .from(donations)
    .where(eq(donations.activityId, activity.id));

  return {
    viewer,
    activity,
    myDonations: mine,
    myTotals: sumByCurrency(mine),
    raisedTotals: sumByCurrency(raisedRows),
    donorCount: raised?.count ?? 0,
  };
}

// ── Equipo (panel) ───────────────────────────────────────────────────────────

export async function listDonors(lang: Locale) {
  await requireAdmin(lang);
  const rows = await db().query.donors.findMany({
    orderBy: [asc(donors.name)],
    with: { donations: { columns: { amount: true, currency: true } } },
  });
  return rows.map(({ donations: ds, ...d }) => ({ ...d, count: ds.length, totals: sumByCurrency(ds) }));
}

export async function listDonations(lang: Locale) {
  await requireAdmin(lang);
  return db().query.donations.findMany({
    orderBy: [desc(donations.receivedOn), desc(donations.createdAt)],
    with: {
      donor: { columns: { name: true, email: true, phone: true } },
      activity: { columns: { title: true } },
    },
  });
}

export async function listActivities(lang: Locale) {
  await requireAdmin(lang);
  const rows = await db().query.activities.findMany({
    orderBy: [desc(activities.date)],
    with: { donations: { columns: { amount: true, currency: true } } },
  });
  return rows.map(({ donations: ds, ...a }) => ({ ...a, count: ds.length, totals: sumByCurrency(ds) }));
}

export async function getActivityById(lang: Locale, id: string) {
  await requireAdmin(lang);
  return (await db().query.activities.findFirst({ where: eq(activities.id, id) })) ?? null;
}

export async function getPanelSummary(lang: Locale) {
  await requireAdmin(lang);
  const [counts] = await db()
    .select({
      donors: sql<number>`(select count(*)::int from ${donors})`,
      donations: sql<number>`(select count(*)::int from ${donations})`,
      activities: sql<number>`(select count(*)::int from ${activities})`,
    })
    .from(sql`(select 1) as one`);
  const all = await db().select({ amount: donations.amount, currency: donations.currency }).from(donations);
  return { ...counts, totals: sumByCurrency(all) };
}

// ── Formato ──────────────────────────────────────────────────────────────────

export function formatMoney(amount: number, currency: Currency, lang: Locale) {
  return new Intl.NumberFormat(lang === "es" ? "es-GT" : "en-US", { style: "currency", currency }).format(amount);
}

export function formatDate(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang === "es" ? "es-GT" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
