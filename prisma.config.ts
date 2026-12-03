import { loadEnvConfig } from "@next/env";
import { defineConfig, env } from "prisma/config";

loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "src/prisma/schema.prisma",
  migrations: {
    path: "src/prisma/migrations",
    seed: "tsx src/prisma/seed.ts",
  },
  datasource: {
    // Prisma CLI operations such as migrate deploy need Neon’s direct connection.
    // The application keeps using DATABASE_URL, which Neon provides through its pooler.
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
