// Lee la carga masiva de donantes: filas pegadas desde Excel / Google Sheets
// (separadas por tabulador) o un .csv (coma o punto y coma).
//
// Columnas (en este orden si no hay encabezado):
//   correo | monto | moneda | nombre | teléfono | idioma
// Hace falta el correo o el teléfono. Si la primera fila es un encabezado, se usan
// sus nombres para ubicar cada columna (en cualquier orden).

import type { Currency } from "@/db";

export type BulkParsed = {
  line: number;
  email: string | null;
  amount: number | null;
  currency: Currency;
  name: string;
  phone: string | null;
  language: "es" | "en";
};
export type BulkError = { line: number; email: string; error: string };

type Field = "email" | "amount" | "currency" | "name" | "phone" | "language";
const defaultOrder: Field[] = [
  "email",
  "amount",
  "currency",
  "name",
  "phone",
  "language",
];

const headerNames: Record<Field, RegExp> = {
  email: /^(correo|e-?mail|correo electr[oó]nico)$/,
  amount: /^(monto|aporte|donaci[oó]n|amount|gift)$/,
  currency: /^(moneda|currency)$/,
  name: /^(nombre|nombre completo|name|full name)$/,
  phone: /^(tel[eé]fono|telefono|whatsapp|celular|phone)$/,
  language: /^(idioma|language|lang)$/,
};

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** Divide una línea respetando comillas ("a, b"). */
function splitLine(line: string, sep: string): string[] {
  if (sep === "\t") return line.split("\t");
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === sep && !quoted) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

function detectSep(lines: string[]): string {
  const sample = lines.slice(0, 5).join("\n");
  if (sample.includes("\t")) return "\t";
  if (sample.split(";").length > sample.split(",").length) return ";";
  return ",";
}

function parseAmount(v: string): number | null | "bad" {
  const t = v.trim();
  if (!t) return null;
  let n = t.replace(/[^\d.,]/g, "");
  // «1,234.50» o «1.234,50»: el último separador es el decimal.
  const lastComma = n.lastIndexOf(",");
  const lastDot = n.lastIndexOf(".");
  if (lastComma > lastDot) n = n.replace(/\./g, "").replace(",", ".");
  else n = n.replace(/,/g, "");
  const x = Number(n);
  if (!Number.isFinite(x) || x <= 0 || x > 10_000_000) return "bad";
  return x;
}

function parseCurrency(v: string, amountRaw: string): Currency | "bad" {
  const t = norm(v);
  if (!t) return /\$|usd/i.test(amountRaw) ? "USD" : "GTQ";
  if (/^(gtq|q|quetzal(es)?)$/.test(t)) return "GTQ";
  if (/^(usd|\$|us\$|d[oó]lar(es)?|dollars?)$/.test(t)) return "USD";
  return "bad";
}

function parseLanguage(v: string): "es" | "en" {
  return /^(en|english|ingl[eé]s|eng)$/.test(norm(v)) ? "en" : "es";
}

/** Teléfono: se respeta si trae «+»; 8 dígitos sin código se asumen de Guatemala (+502). */
function parsePhone(v: string): string | null {
  const t = v.trim();
  if (!t) return null;
  const digits = t.replace(/\D/g, "");
  if (!digits) return null;
  if (t.startsWith("+"))
    return `+${t
      .slice(1)
      .replace(/[^\d\s-]/g, "")
      .trim()}`.slice(0, 40);
  if (digits.length === 8)
    return `+502 ${digits.slice(0, 4)} ${digits.slice(4)}`;
  return `+${digits}`.slice(0, 40);
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseBulk(raw: string): {
  rows: BulkParsed[];
  errors: BulkError[];
} {
  const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/);
  const sep = detectSep(lines.filter((l) => l.trim()));
  let order = defaultOrder;
  const rows: BulkParsed[] = [];
  const errors: BulkError[] = [];
  const seen = new Set<string>();

  lines.forEach((text, i) => {
    const line = i + 1;
    if (!text.trim()) return;
    const cells = splitLine(text, sep).map((c) => c.trim());

    // ¿Encabezado? (ninguna celda tiene «@» y alguna coincide con un nombre de columna)
    if (!cells.some((c) => c.includes("@"))) {
      const mapped = cells.map((c) =>
        (Object.keys(headerNames) as Field[]).find((f) =>
          headerNames[f].test(norm(c)),
        ),
      );
      if (mapped.some(Boolean)) {
        if (rows.length === 0 && errors.length === 0)
          order = mapped.map((f) => f ?? ("" as Field));
        return;
      }
    }

    const get = (f: Field) => {
      const idx = order.indexOf(f);
      return idx >= 0 ? (cells[idx] ?? "") : "";
    };
    // Correo o teléfono: basta uno de los dos (el modo de invitación decide cuál es obligatorio).
    const emailRaw = get("email").toLowerCase();
    const phone = parsePhone(get("phone"));
    const id = emailRaw || phone || "";
    const email = emailRaw || null;
    if (email && !emailRe.test(email))
      return errors.push({ line, email: id, error: "Correo no válido" });
    if (!email && !phone)
      return errors.push({
        line,
        email: id,
        error: "Falta el correo o el teléfono",
      });
    const key = email ?? `tel:${phone}`;
    if (seen.has(key))
      return errors.push({
        line,
        email: id,
        error: email
          ? "Correo repetido en la carga"
          : "Teléfono repetido en la carga",
      });
    seen.add(key);

    const amountRaw = get("amount");
    const amount = parseAmount(amountRaw);
    if (amount === "bad")
      return errors.push({
        line,
        email: id,
        error: `Monto no válido («${amountRaw}»)`,
      });
    const currency = parseCurrency(get("currency"), amountRaw);
    if (currency === "bad")
      return errors.push({
        line,
        email: id,
        error: `Moneda no válida («${get("currency")}»): usa GTQ o USD`,
      });
    const name = get("name").slice(0, 160);
    if (name && name.length < 2)
      return errors.push({ line, email: id, error: "Nombre demasiado corto" });

    rows.push({
      line,
      email,
      amount,
      currency,
      name,
      phone,
      language: parseLanguage(get("language")),
    });
  });

  return { rows, errors };
}
