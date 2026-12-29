// Países para el perfil del donante y el panel, con su código telefónico.
// Se guarda el nombre en español (campo `country`) y el teléfono como «+502 5555 1234».

export type Country = { iso: string; es: string; en: string; dial: string };

export const countries: Country[] = [
  { iso: "GT", es: "Guatemala", en: "Guatemala", dial: "+502" },
  { iso: "US", es: "Estados Unidos", en: "United States", dial: "+1" },
  { iso: "CA", es: "Canadá", en: "Canada", dial: "+1" },
  { iso: "MX", es: "México", en: "Mexico", dial: "+52" },
  { iso: "SV", es: "El Salvador", en: "El Salvador", dial: "+503" },
  { iso: "HN", es: "Honduras", en: "Honduras", dial: "+504" },
  { iso: "NI", es: "Nicaragua", en: "Nicaragua", dial: "+505" },
  { iso: "CR", es: "Costa Rica", en: "Costa Rica", dial: "+506" },
  { iso: "PA", es: "Panamá", en: "Panama", dial: "+507" },
  { iso: "CO", es: "Colombia", en: "Colombia", dial: "+57" },
  { iso: "PE", es: "Perú", en: "Peru", dial: "+51" },
  { iso: "AR", es: "Argentina", en: "Argentina", dial: "+54" },
  { iso: "CL", es: "Chile", en: "Chile", dial: "+56" },
  { iso: "ES", es: "España", en: "Spain", dial: "+34" },
  { iso: "DE", es: "Alemania", en: "Germany", dial: "+49" },
  { iso: "GB", es: "Reino Unido", en: "United Kingdom", dial: "+44" },
];

export const dialCodes = [...new Set(countries.map((c) => c.dial))];

export function countryByName(name: string | null | undefined) {
  if (!name) return undefined;
  const n = name.trim().toLowerCase();
  return countries.find((c) => c.es.toLowerCase() === n || c.en.toLowerCase() === n);
}

/** Separa «+502 5555 1234» en código y número (para rellenar el formulario). */
export function splitPhone(phone: string | null | undefined): { dial: string; number: string } {
  const m = (phone ?? "").trim().match(/^(\+\d{1,4})\s*(.*)$/);
  if (m && dialCodes.includes(m[1])) return { dial: m[1], number: m[2] };
  return { dial: "", number: phone ?? "" };
}

/** Une código y número. Devuelve null si no hay número. Acepta solo dígitos, espacios y guiones. */
export function joinPhone(dial: string, number: string): string | null {
  const raw = number.trim();
  const n = raw.replace(/[^\d\s-]/g, "").replace(/\s+/g, " ").trim();
  if (!n) return null;
  // Si escribió el número completo con «+», se respeta tal cual.
  if (raw.startsWith("+")) return `+${n}`;
  const code = dialCodes.includes(dial) ? dial : "";
  return code ? `${code} ${n}` : n;
}

/** País de un formulario con <CountryPhone>: «__other» = otro país no listado. */
export function countryOf(raw: FormDataEntryValue | null) {
  const v = String(raw ?? "").trim().slice(0, 80);
  if (!v) return null;
  return v === "__other" ? "Otro" : v;
}

/** Teléfono con código de país a partir de los campos `phoneCode` y `phoneNumber`. */
export function phoneOf(fd: FormData) {
  return joinPhone(String(fd.get("phoneCode") ?? ""), String(fd.get("phoneNumber") ?? ""))?.slice(0, 40) ?? null;
}
