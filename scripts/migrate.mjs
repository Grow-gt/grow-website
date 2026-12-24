// Aplica las migraciones de ./drizzle antes del build (Vercel) o a mano
// (`npm run db:migrate`). Sin DATABASE_URL no hace nada, para que el sitio
// público pueda compilarse en cualquier entorno.
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] Sin DATABASE_URL: se omiten las migraciones.");
  process.exit(0);
}
await migrate(drizzle(neon(url)), { migrationsFolder: "./drizzle" });
console.log("[migrate] Migraciones aplicadas.");
