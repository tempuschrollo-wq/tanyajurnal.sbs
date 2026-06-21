import type { Config } from "drizzle-kit";

export default {
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  // drizzle-kit 0.28.x: sintaks baru ,  `dialect` + `dbCredentials.url`
  // (menggantikan `driver: "pg"` + `connectionString` era 0.20.x).
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "",
  },
  verbose: true,
  strict: true,
} satisfies Config;
