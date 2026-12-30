"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createDonation,
  createDonor,
  importDonors,
  saveActivity,
  whatsappInvite,
  type BulkState,
  type DonorFormState,
  type FormState,
  type WaState,
} from "@/app/[lang]/panel/actions";
import type { Locale } from "@/i18n/config";
import { CountryPhone } from "./CountryPhone";

export const inputCls =
  "w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-purple";
const labelCls = "flex flex-col gap-1.5 text-sm font-bold text-purple";
const hintCls = "text-[13px] font-normal text-purple-muted";

function Status({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p className="rounded-xl bg-coral/20 px-4 py-3 text-sm font-bold text-purple">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p className="rounded-xl bg-turquoise/30 px-4 py-3 text-sm font-bold text-purple">
        {state.ok}
      </p>
    );
  return null;
}

function Submit({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="cursor-pointer self-start rounded-full bg-purple px-7 py-3 font-bold text-white transition-colors hover:bg-purple-bright disabled:opacity-60"
    >
      {pending ? "Guardando…" : children}
    </button>
  );
}

/** Limpia el formulario después de guardar bien. */
function useResetOnOk(state: FormState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

/** Opciones de destino de una donación: actividades y fondos. */
function DestinationOptions({
  activities,
  funds,
}: {
  activities: { id: string; title: string }[];
  funds: string[];
}) {
  return (
    <>
      {activities.length > 0 && (
        <optgroup label="Actividades">
          {activities.map((a) => (
            <option key={a.id} value={`activity:${a.id}`}>
              {a.title}
            </option>
          ))}
        </optgroup>
      )}
      <optgroup label="Fondos">
        {funds.map((f) => (
          <option key={f} value={`fund:${f}`}>
            {f}
          </option>
        ))}
      </optgroup>
    </>
  );
}

type Option = { id: string; title: string };

/** Destino, medio y fecha de un aporte (el destino arranca en el primer fondo). */
function DonationDetails({
  activities,
  funds,
}: {
  activities: Option[];
  funds: string[];
}) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <label className={labelCls}>
        Destino
        <select
          name="destination"
          defaultValue={`fund:${funds[0]}`}
          className={inputCls}
        >
          <DestinationOptions activities={activities} funds={funds} />
        </select>
      </label>
      <label className={labelCls}>
        Medio
        <select name="method" defaultValue="transferencia" className={inputCls}>
          <option value="transferencia">Transferencia</option>
          <option value="remesa">Remesa</option>
          <option value="efectivo">Efectivo</option>
          <option value="otro">Otro</option>
        </select>
      </label>
      <label className={labelCls}>
        Fecha en que se recibió
        <input
          name="receivedOn"
          type="date"
          defaultValue={today}
          className={inputCls}
        />
      </label>
    </>
  );
}

/** Cómo invitar: correo (Clerk), enlace para WhatsApp, o sin invitar todavía. */
function InviteChoice() {
  const opt =
    "flex cursor-pointer items-start gap-3 rounded-xl border-2 border-border bg-white px-4 py-3 text-[15px] font-bold text-purple has-[:checked]:border-purple";
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-2 text-sm font-bold text-purple">
        Invitación al portal
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className={opt}>
          <input
            type="radio"
            name="invite"
            value="email"
            defaultChecked
            className="mt-0.5 h-5 w-5 accent-[#46074F]"
          />
          <span>
            Por correo
            <span className={`block ${hintCls}`}>
              Le llega el correo con el código de acceso.
            </span>
          </span>
        </label>
        <label className={opt}>
          <input
            type="radio"
            name="invite"
            value="whatsapp"
            className="mt-0.5 h-5 w-5 accent-[#46074F]"
          />
          <span>
            Por WhatsApp
            <span className={`block ${hintCls}`}>
              Te damos un enlace con el mensaje listo para enviar.
            </span>
          </span>
        </label>
        <label className={opt}>
          <input
            type="radio"
            name="invite"
            value="none"
            className="mt-0.5 h-5 w-5 accent-[#46074F]"
          />
          <span>
            Todavía no
            <span className={`block ${hintCls}`}>
              Lo invitas después desde la lista.
            </span>
          </span>
        </label>
      </div>
    </fieldset>
  );
}

/** Botón verde que abre WhatsApp con el mensaje de invitación. */
export function WhatsAppLink({
  href,
  label = "Enviar por WhatsApp",
}: {
  href: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-[15px] font-bold !text-[#073B1E] hover:brightness-95"
    >
      {label} ↗
    </a>
  );
}

export function DonorForm({
  lang,
  activities,
  funds,
}: {
  lang: Locale;
  activities: Option[];
  funds: string[];
}) {
  const [state, action, pending] = useActionState<DonorFormState, FormData>(
    createDonor,
    {},
  );
  const ref = useResetOnOk(state);
  return (
    <form
      ref={ref}
      action={action}
      className="grid gap-4 rounded-card bg-lilac p-6 sm:grid-cols-2"
    >
      <input type="hidden" name="lang" value={lang} />
      <p className="text-[15px] text-purple-muted sm:col-span-2">
        Basta con el correo <b>o</b> el WhatsApp y su aporte: si invitas por
        correo, escribe el correo; si invitas por WhatsApp, el teléfono. Al
        entrar por primera vez, el donante completa lo que falte, responde la
        encuesta y ya ve cuánto ha donado.
      </p>
      <label className={`${labelCls} sm:col-span-2`}>
        Nombre{" "}
        <span className={hintCls}>
          (opcional: si lo dejas vacío, lo completa el donante)
        </span>
        <input name="name" autoComplete="off" className={inputCls} />
      </label>
      <label className={labelCls}>
        <span>
          Correo{" "}
          <span className={hintCls}>(obligatorio si invitas por correo)</span>
        </span>
        <input name="email" type="email" className={inputCls} />
      </label>
      <label className={labelCls}>
        Idioma del portal y los mensajes
        <select name="language" defaultValue="es" className={inputCls}>
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </label>
      <CountryPhone lang="es" optionalHint="(opcional)" />

      <fieldset className="grid gap-4 rounded-xl border-2 border-border bg-white/50 p-4 sm:col-span-2 sm:grid-cols-2">
        <legend className="px-2 text-sm font-bold text-purple">
          Aporte{" "}
          <span className={hintCls}>(déjalo vacío si aún no hay aporte)</span>
        </legend>
        <label className={labelCls}>
          Monto
          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            className={inputCls}
          />
        </label>
        <label className={labelCls}>
          Moneda
          <select name="currency" defaultValue="GTQ" className={inputCls}>
            <option value="GTQ">Quetzales (GTQ)</option>
            <option value="USD">Dólares (USD)</option>
          </select>
        </label>
        <DonationDetails activities={activities} funds={funds} />
      </fieldset>

      <label className={`${labelCls} sm:col-span-2`}>
        Notas internas{" "}
        <span className={hintCls}>(opcional, no las ve el donante)</span>
        <textarea name="notes" rows={2} className={inputCls} />
      </label>
      <label className="flex items-start gap-3 text-[15px] font-bold text-purple sm:col-span-2">
        <input
          type="checkbox"
          name="recognitionConsent"
          className="mt-0.5 h-5 w-5 accent-[#46074F]"
        />
        <span>
          Ya dio permiso para aparecer con su nombre en agradecimientos
          <span className={`block ${hintCls}`}>
            Sin montos. Si no, lo decide en la encuesta.
          </span>
        </span>
      </label>

      <InviteChoice />

      <div className="flex flex-col gap-3 sm:col-span-2">
        <Status state={state} />
        {state.waLink && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4">
            <span className="text-[15px] text-purple">
              Invitación lista para <b>{state.waName}</b>. Si no guardaste su
              teléfono, WhatsApp te pedirá elegir el contacto.
            </span>
            <WhatsAppLink href={state.waLink} />
          </div>
        )}
        <Submit pending={pending}>Guardar donante</Submit>
      </div>
    </form>
  );
}

/** Carga masiva: pegar filas desde Excel/Sheets o subir un .csv. */
export function BulkDonorForm({
  lang,
  activities,
  funds,
}: {
  lang: Locale;
  activities: Option[];
  funds: string[];
}) {
  const [state, action, pending] = useActionState<BulkState, FormData>(
    importDonors,
    {},
  );
  return (
    <div className="flex flex-col gap-4">
      <form
        action={action}
        className="grid gap-4 rounded-card bg-lilac p-6 sm:grid-cols-2"
      >
        <input type="hidden" name="lang" value={lang} />
        <div className="text-[15px] text-purple-muted sm:col-span-2">
          <p>
            Copia las filas desde Excel o Google Sheets y pégalas aquí, o sube
            un archivo <b>.csv</b>. Columnas, en este orden:{" "}
            <b>correo · monto · moneda · nombre · teléfono · idioma</b>. Cada
            fila necesita el correo (si invitas por correo) o el teléfono (si
            invitas por WhatsApp); si la primera fila tiene esos títulos, las
            columnas pueden ir en cualquier orden.
          </p>
          <p className="mt-1">
            Moneda: GTQ o USD (si está vacía, GTQ). Idioma: es o en. Teléfono de
            8 dígitos sin código = Guatemala (+502). Los correos o teléfonos que
            ya existen no se tocan.
          </p>
        </div>
        <label className={`${labelCls} sm:col-span-2`}>
          Filas
          <textarea
            name="rows"
            rows={6}
            spellCheck={false}
            placeholder={
              "correo\tmonto\tmoneda\tnombre\tteléfono\tidioma\nana@correo.com\t500\tGTQ\tAna López\t55551234\tes\njohn@mail.com\t100\tUSD\t\t+1 555 555 1234\ten"
            }
            className={`${inputCls} font-mono text-[14px]`}
          />
        </label>
        <label className={`${labelCls} sm:col-span-2`}>
          O un archivo .csv
          <input
            name="file"
            type="file"
            accept=".csv,text/csv,text/plain"
            className="text-[15px] font-normal"
          />
        </label>
        <fieldset className="grid gap-4 rounded-xl border-2 border-border bg-white/50 p-4 sm:col-span-2 sm:grid-cols-3">
          <legend className="px-2 text-sm font-bold text-purple">
            Para todos los aportes de esta carga
          </legend>
          <DonationDetails activities={activities} funds={funds} />
        </fieldset>
        <InviteChoice />
        <div className="flex flex-col gap-3 sm:col-span-2">
          {state.error && <Status state={{ error: state.error }} />}
          {state.summary && <Status state={{ ok: state.summary }} />}
          <Submit pending={pending}>Cargar donantes</Submit>
        </div>
      </form>

      {state.rows && state.rows.length > 0 && (
        <div className="overflow-x-auto rounded-card border border-border">
          <table className="w-full min-w-[620px] text-left text-[15px]">
            <thead className="bg-lilac text-sm text-purple">
              <tr>
                <th className="px-4 py-3 font-bold">Fila</th>
                <th className="px-4 py-3 font-bold">Correo</th>
                <th className="px-4 py-3 font-bold">Resultado</th>
                <th className="px-4 py-3 font-bold">WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {state.rows.map((r) => (
                <tr key={r.line} className="border-t border-border">
                  <td className="px-4 py-3 text-purple-muted">{r.line}</td>
                  <td className="px-4 py-3">
                    {r.email}
                    {r.name && (
                      <span className="block text-sm text-purple-muted">
                        {r.name}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{r.result}</td>
                  <td className="px-4 py-3">
                    {r.waLink ? (
                      <WhatsAppLink href={r.waLink} label="Enviar" />
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Botón de la lista: crea un enlace de invitación nuevo y abre WhatsApp. */
export function WhatsAppInviteButton({
  lang,
  id,
}: {
  lang: Locale;
  id: string;
}) {
  const [state, action, pending] = useActionState<WaState, FormData>(
    whatsappInvite,
    {},
  );
  if (state.waLink)
    return <WhatsAppLink href={state.waLink} label="Abrir WhatsApp" />;
  return (
    <form action={action}>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer text-sm font-bold text-purple underline disabled:opacity-60"
      >
        {pending
          ? "Creando…"
          : state.error
            ? "Reintentar WhatsApp"
            : "WhatsApp"}
      </button>
    </form>
  );
}

export function DonationForm({
  lang,
  donors,
  activities,
  funds,
}: {
  lang: Locale;
  donors: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
  }[];
  activities: { id: string; title: string }[];
  funds: string[];
}) {
  const [state, action, pending] = useActionState(createDonation, {});
  const ref = useResetOnOk(state);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form
      ref={ref}
      action={action}
      className="grid gap-4 rounded-card bg-lilac p-6 sm:grid-cols-2"
    >
      <input type="hidden" name="lang" value={lang} />
      <label className={`${labelCls} sm:col-span-2`}>
        Donante
        <select name="donorId" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Elige un donante…
          </option>
          {donors.map((d) => (
            <option key={d.id} value={d.id}>
              {[d.name, d.email ?? d.phone].filter(Boolean).join(" · ")}
            </option>
          ))}
        </select>
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Destino
        <select
          name="destination"
          required
          defaultValue=""
          className={inputCls}
        >
          <option value="" disabled>
            ¿A qué actividad o fondo va?
          </option>
          <DestinationOptions activities={activities} funds={funds} />
        </select>
      </label>
      <label className={labelCls}>
        Monto
        <input
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          required
          className={inputCls}
        />
      </label>
      <label className={labelCls}>
        Moneda
        <select name="currency" defaultValue="GTQ" className={inputCls}>
          <option value="GTQ">Quetzales (GTQ)</option>
          <option value="USD">Dólares (USD)</option>
        </select>
      </label>
      <label className={labelCls}>
        Medio
        <select name="method" defaultValue="transferencia" className={inputCls}>
          <option value="transferencia">Transferencia</option>
          <option value="remesa">Remesa</option>
          <option value="efectivo">Efectivo</option>
          <option value="otro">Otro</option>
        </select>
      </label>
      <label className={labelCls}>
        Fecha en que se recibió
        <input
          name="receivedOn"
          type="date"
          defaultValue={today}
          required
          className={inputCls}
        />
      </label>
      <label className={labelCls}>
        Referencia{" "}
        <span className={hintCls}>
          (n.º de transferencia o remesa, opcional)
        </span>
        <input name="reference" className={inputCls} />
      </label>
      <label className={labelCls}>
        Notas internas <span className={hintCls}>(opcional)</span>
        <input name="notes" className={inputCls} />
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <Status state={state} />
        <Submit pending={pending}>Registrar donación</Submit>
      </div>
    </form>
  );
}

export type ActivityValues = {
  id?: string;
  title: string;
  slug: string;
  date: string;
  place: string;
  summary: string;
  story: string;
  photos: string;
  results: string;
  fundUses: string;
  published: boolean;
};

export function ActivityForm({
  lang,
  values,
  saved,
}: {
  lang: Locale;
  values: ActivityValues;
  saved?: boolean;
}) {
  const [state, action, pending] = useActionState(
    saveActivity,
    saved ? { ok: "Informe guardado." } : {},
  );
  return (
    <form
      action={action}
      className="grid gap-5 rounded-card bg-lilac p-6 sm:grid-cols-2"
    >
      <input type="hidden" name="lang" value={lang} />
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <label className={`${labelCls} sm:col-span-2`}>
        Título
        <input
          name="title"
          required
          defaultValue={values.title}
          className={inputCls}
        />
      </label>
      <label className={labelCls}>
        Enlace del informe
        <span className={hintCls}>
          Minúsculas y guiones, p. ej. concepcion-pinula-2026
        </span>
        <input
          name="slug"
          required
          defaultValue={values.slug}
          className={inputCls}
        />
      </label>
      <label className={labelCls}>
        Fecha
        <input
          name="date"
          type="date"
          required
          defaultValue={values.date}
          className={inputCls}
        />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Lugar
        <input
          name="place"
          required
          defaultValue={values.place}
          className={inputCls}
        />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Resumen <span className={hintCls}>(1–2 frases)</span>
        <textarea
          name="summary"
          rows={2}
          defaultValue={values.summary}
          className={inputCls}
        />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Historia{" "}
        <span className={hintCls}>
          Separa los párrafos con una línea en blanco.
        </span>
        <textarea
          name="story"
          rows={10}
          defaultValue={values.story}
          className={inputCls}
        />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Resultados{" "}
        <span className={hintCls}>
          Uno por línea: «Indicador | valor», p. ej. «Bolsas entregadas | 120»
        </span>
        <textarea
          name="results"
          rows={4}
          defaultValue={values.results}
          className={`${inputCls} font-mono text-[14px]`}
        />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Uso de los fondos{" "}
        <span className={hintCls}>
          Uno por línea: «Concepto | monto | GTQ o USD», p. ej. «Útiles
          escolares | 3500 | GTQ»
        </span>
        <textarea
          name="fundUses"
          rows={5}
          defaultValue={values.fundUses}
          className={`${inputCls} font-mono text-[14px]`}
        />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Fotos{" "}
        <span className={hintCls}>
          Una por línea: «ruta | descripción», p. ej.
          «/informes/concepcion-pinula/01.jpg | Entrega de bolsas». La primera
          es la portada.
        </span>
        <textarea
          name="photos"
          rows={5}
          defaultValue={values.photos}
          className={`${inputCls} font-mono text-[14px]`}
        />
      </label>
      <label className="flex items-center gap-3 text-[15px] font-bold text-purple sm:col-span-2">
        <input
          type="checkbox"
          name="published"
          defaultChecked={values.published}
          className="h-5 w-5 accent-[#46074F]"
        />
        Publicado: los donantes de esta actividad pueden ver el informe
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <Status state={state} />
        <Submit pending={pending}>Guardar informe</Submit>
      </div>
    </form>
  );
}

/** Botón de envío que pide confirmación antes de continuar (para eliminar). */
export function ConfirmButton({
  message,
  children,
}: {
  message: string;
  children: string;
}) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="cursor-pointer text-sm font-bold text-purple-muted underline hover:text-coral"
    >
      {children}
    </button>
  );
}

/** Selector de idioma del donante en la lista: se guarda al cambiarlo. */
export function LanguageSelect({ value }: { value: "es" | "en" }) {
  return (
    <select
      name="language"
      defaultValue={value}
      aria-label="Idioma del donante"
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
      className="cursor-pointer rounded-lg border-2 border-border bg-white px-2 py-1 text-sm font-bold text-purple"
    >
      <option value="es">Español</option>
      <option value="en">English</option>
    </select>
  );
}
