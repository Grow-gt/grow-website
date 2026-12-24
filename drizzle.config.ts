import { defineConfig } from "drizzle-kit";

// Migraciones SQL versionadas en ./drizzle. Generar: `npm run db:generate`.
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
