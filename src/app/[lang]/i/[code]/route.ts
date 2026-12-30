import { eq } from "drizzle-orm";
import { db, inviteLinks } from "@/db";
import { hasLocale } from "@/i18n/config";

/**
 * Enlace corto de invitación (growgt.org/es/i/<code>) que se manda por WhatsApp.
 * Devuelve una página mínima con la vista previa de Grow Together (lo que lee
 * WhatsApp) y lleva enseguida a la invitación de Clerk.
 */

const text = {
  es: {
    title: "Tu portal de donante · Grow Together",
    description: "Mira tu aporte y la memoria anual 2026 de Grow Together.",
    go: "Abrir mi portal",
  },
  en: {
    title: "Your donor portal · Grow Together",
    description: "See your gift and the Grow Together 2026 annual report.",
    go: "Open my portal",
  },
};

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export async function GET(
  request: Request,
  ctx: RouteContext<"/[lang]/i/[code]">,
) {
  const { lang: raw, code } = await ctx.params;
  const lang = hasLocale(raw) ? raw : "es";
  const origin = new URL(request.url).origin;

  const link = /^[\w-]{4,32}$/.test(code)
    ? await db().query.inviteLinks.findFirst({
        where: eq(inviteLinks.code, code),
      })
    : undefined;
  // Enlace desconocido: al ingreso normal del portal.
  // Con invitación de Clerk: directo a ella. Sin correo todavía: página para activarlo.
  const target = link
    ? (link.url ?? `${origin}/${lang}/portal/activar/${code}`)
    : `${origin}/${lang}/portal/ingresar`;
  const t = text[lang];
  const image = `${origin}/informes/memoria-2026/portada.jpg`;

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(t.title)}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="Grow Together">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:url" content="${esc(`${origin}/${lang}/i/${code}`)}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=${esc(target)}">
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;color:#46074F}a{color:#46074F;font-weight:700}</style>
</head>
<body>
<p><a href="${esc(target)}">${esc(t.go)} →</a></p>
<script>location.replace(${JSON.stringify(target).replace(/</g, "\\u003c")});</script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
    },
  });
}
