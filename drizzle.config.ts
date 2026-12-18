import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle/migrations_sqlite",
  dbCredentials: {
    url: process.env.DATABASE_PATH ?? "./data/mentamark.db",
  },
});
