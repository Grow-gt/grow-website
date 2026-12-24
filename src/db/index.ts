import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Cliente de la base de datos (Neon por HTTP). Se crea al primer uso para que
 * el build de las páginas públicas no necesite DATABASE_URL.
 */
let client: ReturnType<typeof drizzle<typeof schema>> | undefined;

export function db() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Falta DATABASE_URL (Neon). Ver .env.local / Vercel.");
    client = drizzle(neon(url), { schema });
  }
  return client;
}

export * from "./schema";
