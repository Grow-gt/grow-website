import { relations } from "drizzle-orm";
import { boolean, date, index, jsonb, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Esquema del portal de donantes.
 * - donors: personas u organizaciones que donan (se enlazan a Clerk por correo).
 * - activities: cada actividad o campaña, con su informe para donantes.
 * - donations: cada aporte registrado por el equipo en el panel.
 */

export const donors = pgTable("donors", {
  id: uuid("id").primaryKey().defaultRandom(),
  /**
   * Siempre en minúsculas: es la llave para enlazar con el login. Puede faltar
   * si el equipo lo registró solo con WhatsApp: lo escribe el donante al activar
   * su enlace de invitación.
   */
  email: text("email").unique(),
  /** Vacío si el equipo solo precargó el correo: lo completa el donante al entrar. */
  name: text("name").notNull().default(""),
  country: text("country"),
  /** Con código de país, p. ej. «+502 5555 1234». */
  phone: text("phone"),
  notes: text("notes"),
  /**
   * Permiso para aparecer con su nombre (sin montos) en agradecimientos de
   * informes futuros. Desactivado por defecto: sin permiso, nunca se nombra.
   */
  recognitionConsent: boolean("recognition_consent").notNull().default(false),
  /** Idioma de los correos y del portal para este donante. */
  language: text("language").$type<"es" | "en">().notNull().default("es"),
  /** Fecha en que se le envió la invitación al portal (null = no invitado). */
  invitedAt: timestamp("invited_at", { withTimezone: true }),
  /** Cuándo completó su perfil y la encuesta de bienvenida (null = pendiente). */
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Photo = { src: string; alt: string };
export type FundUse = { concept: string; amount: number; currency: Currency };
export type Result = { label: string; value: string };

export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  date: date("date").notNull(),
  place: text("place").notNull(),
  /** Resumen corto (1–2 frases) para tarjetas y encabezado del informe. */
  summary: text("summary").notNull().default(""),
  /** Historia de la actividad; párrafos separados por una línea en blanco. */
  story: text("story").notNull().default(""),
  photos: jsonb("photos").$type<Photo[]>().notNull().default([]),
  /** Resultados clave, p. ej. «Bolsas entregadas: 120». */
  results: jsonb("results").$type<Result[]>().notNull().default([]),
  /** En qué se usaron los fondos. */
  fundUses: jsonb("fund_uses").$type<FundUse[]>().notNull().default([]),
  /** Solo los informes publicados se muestran a los donantes. */
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const currencies = ["GTQ", "USD"] as const;
export type Currency = (typeof currencies)[number];
export const methods = ["transferencia", "remesa", "efectivo", "otro"] as const;
export type Method = (typeof methods)[number];

export const donations = pgTable(
  "donations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    donorId: uuid("donor_id")
      .notNull()
      .references(() => donors.id, { onDelete: "cascade" }),
    /** Actividad que financia; null = fondo general u otro destino (ver `fund`). */
    activityId: uuid("activity_id").references(() => activities.id, { onDelete: "set null" }),
    /** Destino cuando no es una actividad concreta: «General», «Mamás que emprenden»… */
    fund: text("fund"),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    currency: text("currency").$type<Currency>().notNull(),
    method: text("method").$type<Method>().notNull(),
    receivedOn: date("received_on").notNull(),
    reference: text("reference"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("donations_donor_idx").on(t.donorId), index("donations_activity_idx").on(t.activityId)],
);

/**
 * Encuesta de bienvenida del portal (una por persona, enlazada por correo).
 * `skipped` = eligió «Ahora no»; puede responderla después desde su portal.
 */
export const surveys = pgTable("surveys", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  skipped: boolean("skipped").notNull().default(false),
  /** Claves de surveyOptions.participation (src/content/survey.ts). */
  participation: jsonb("participation").$type<string[]>().notNull().default([]),
  /** Claves de surveyOptions.pillars. */
  pillars: jsonb("pillars").$type<string[]>().notNull().default([]),
  referralName: text("referral_name"),
  referralContact: text("referral_contact"),
  /** La persona referida aceptó que la contactemos. */
  referralConsent: boolean("referral_consent").notNull().default(false),
  wantsContact: boolean("wants_contact"),
  suggestions: text("suggestions"),
  recognitionConsent: boolean("recognition_consent").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Enlaces cortos de invitación (growgt.org/es/i/<code>) para WhatsApp: llevan
 * a la invitación de Clerk, que es muy larga y parece sospechosa en un chat.
 */
export const inviteLinks = pgTable("invite_links", {
  code: text("code").primaryKey(),
  /** Invitación de Clerk; null = donante sin correo: el enlace abre la página para activarlo. */
  url: text("url"),
  donorId: uuid("donor_id")
    .notNull()
    .references(() => donors.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const donorsRelations = relations(donors, ({ many }) => ({ donations: many(donations) }));
export const activitiesRelations = relations(activities, ({ many }) => ({ donations: many(donations) }));
export const donationsRelations = relations(donations, ({ one }) => ({
  donor: one(donors, { fields: [donations.donorId], references: [donors.id] }),
  activity: one(activities, { fields: [donations.activityId], references: [activities.id] }),
}));
