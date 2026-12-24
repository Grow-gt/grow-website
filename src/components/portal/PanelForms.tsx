"use client";

import { useActionState, useEffect, useRef } from "react";
import { createDonation, createDonor, saveActivity, type FormState } from "@/app/[lang]/panel/actions";
import type { Locale } from "@/i18n/config";

export const inputCls =
  "w-full rounded-xl border-2 border-border bg-white px-4 py-3 text-[16px] text-ink outline-none focus:border-purple";
const labelCls = "flex flex-col gap-1.5 text-sm font-bold text-purple";
const hintCls = "text-[13px] font-normal text-purple-muted";

function Status({ state }: { state: FormState }) {
  if (state.error) return <p className="rounded-xl bg-coral/20 px-4 py-3 text-sm font-bold text-purple">{state.error}</p>;
  if (state.ok) return <p className="rounded-xl bg-turquoise/30 px-4 py-3 text-sm font-bold text-purple">{state.ok}</p>;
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

export function DonorForm({ lang }: { lang: Locale }) {
  const [state, action, pending] = useActionState(createDonor, {});
  const ref = useResetOnOk(state);
  return (
    <form ref={ref} action={action} className="grid gap-4 rounded-card bg-lilac p-6 sm:grid-cols-2">
      <input type="hidden" name="lang" value={lang} />
      <label className={labelCls}>
        Nombre
        <input name="name" required className={inputCls} />
      </label>
      <label className={labelCls}>
        Correo
        <input name="email" type="email" required className={inputCls} />
      </label>
      <label className={labelCls}>
        País <span className={hintCls}>(opcional)</span>
        <input
          name="country"
          className={inputCls}
          placeholder="Guatemala, Estados Unidos…"
          onChange={(e) => {
            // Sugerencia: si el país es EE. UU., los correos van en inglés.
            const v = e.target.value.toLowerCase();
            const sel = e.target.form?.elements.namedItem("language") as HTMLSelectElement | null;
            if (sel) sel.value = /estados unidos|ee\.? ?uu|usa|united states/.test(v) ? "en" : "es";
          }}
        />
      </label>
      <label className={labelCls}>
        Idioma de los correos
        <select name="language" defaultValue="es" className={inputCls}>
          <option value="es">Español</option>
          <option value="en">English</option>
        </select>
      </label>
      <label className={labelCls}>
        Teléfono o WhatsApp <span className={hintCls}>(opcional)</span>
        <input name="phone" className={inputCls} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Notas internas <span className={hintCls}>(no las ve el donante)</span>
        <textarea name="notes" rows={2} className={inputCls} />
      </label>
      <label className="flex items-start gap-3 text-[15px] font-bold text-purple sm:col-span-2">
        <input type="checkbox" name="recognitionConsent" className="mt-0.5 h-5 w-5 accent-[#46074F]" />
        <span>
          Acepta aparecer con su nombre en agradecimientos de informes futuros
          <span className={`block ${hintCls}`}>Sin montos. Márcalo solo si el donante dio su permiso.</span>
        </span>
      </label>
      <label className="flex items-center gap-3 text-[15px] font-bold text-purple sm:col-span-2">
        <input type="checkbox" name="invite" defaultChecked className="h-5 w-5 accent-[#46074F]" />
        Enviar invitación al portal por correo
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <Status state={state} />
        <Submit pending={pending}>Guardar donante</Submit>
      </div>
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
  donors: { id: string; name: string; email: string }[];
  activities: { id: string; title: string }[];
  funds: string[];
}) {
  const [state, action, pending] = useActionState(createDonation, {});
  const ref = useResetOnOk(state);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form ref={ref} action={action} className="grid gap-4 rounded-card bg-lilac p-6 sm:grid-cols-2">
      <input type="hidden" name="lang" value={lang} />
      <label className={`${labelCls} sm:col-span-2`}>
        Donante
        <select name="donorId" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Elige un donante…
          </option>
          {donors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} · {d.email}
            </option>
          ))}
        </select>
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Destino
        <select name="destination" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            ¿A qué actividad o fondo va?
          </option>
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
        </select>
      </label>
      <label className={labelCls}>
        Monto
        <input name="amount" type="number" min="0.01" step="0.01" required className={inputCls} />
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
        <input name="receivedOn" type="date" defaultValue={today} required className={inputCls} />
      </label>
      <label className={labelCls}>
        Referencia <span className={hintCls}>(n.º de transferencia o remesa, opcional)</span>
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

export function ActivityForm({ lang, values, saved }: { lang: Locale; values: ActivityValues; saved?: boolean }) {
  const [state, action, pending] = useActionState(saveActivity, saved ? { ok: "Informe guardado." } : {});
  return (
    <form action={action} className="grid gap-5 rounded-card bg-lilac p-6 sm:grid-cols-2">
      <input type="hidden" name="lang" value={lang} />
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <label className={`${labelCls} sm:col-span-2`}>
        Título
        <input name="title" required defaultValue={values.title} className={inputCls} />
      </label>
      <label className={labelCls}>
        Enlace del informe
        <span className={hintCls}>Minúsculas y guiones, p. ej. concepcion-pinula-2026</span>
        <input name="slug" required defaultValue={values.slug} className={inputCls} />
      </label>
      <label className={labelCls}>
        Fecha
        <input name="date" type="date" required defaultValue={values.date} className={inputCls} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Lugar
        <input name="place" required defaultValue={values.place} className={inputCls} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Resumen <span className={hintCls}>(1–2 frases)</span>
        <textarea name="summary" rows={2} defaultValue={values.summary} className={inputCls} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Historia <span className={hintCls}>Separa los párrafos con una línea en blanco.</span>
        <textarea name="story" rows={10} defaultValue={values.story} className={inputCls} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Resultados <span className={hintCls}>Uno por línea: «Indicador | valor», p. ej. «Bolsas entregadas | 120»</span>
        <textarea name="results" rows={4} defaultValue={values.results} className={`${inputCls} font-mono text-[14px]`} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Uso de los fondos{" "}
        <span className={hintCls}>Uno por línea: «Concepto | monto | GTQ o USD», p. ej. «Útiles escolares | 3500 | GTQ»</span>
        <textarea name="fundUses" rows={5} defaultValue={values.fundUses} className={`${inputCls} font-mono text-[14px]`} />
      </label>
      <label className={`${labelCls} sm:col-span-2`}>
        Fotos{" "}
        <span className={hintCls}>
          Una por línea: «ruta | descripción», p. ej. «/informes/concepcion-pinula/01.jpg | Entrega de bolsas». La primera es la
          portada.
        </span>
        <textarea name="photos" rows={5} defaultValue={values.photos} className={`${inputCls} font-mono text-[14px]`} />
      </label>
      <label className="flex items-center gap-3 text-[15px] font-bold text-purple sm:col-span-2">
        <input type="checkbox" name="published" defaultChecked={values.published} className="h-5 w-5 accent-[#46074F]" />
        Publicado: los donantes de esta actividad pueden ver el informe
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <Status state={state} />
        <Submit pending={pending}>Guardar informe</Submit>
      </div>
    </form>
  );
}
