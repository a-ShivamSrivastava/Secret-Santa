import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedSql: NeonQueryFunction<false, false> | null = null;

export class DatabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

export function getNeonSql(): NeonQueryFunction<false, false> {
  if (typeof window !== "undefined") {
    throw new Error("Database client must only be used on the server.");
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new DatabaseConfigError(
      "DATABASE_URL is not configured. Please add your Neon PostgreSQL connection string."
    );
  }

  if (!cachedSql) {
    cachedSql = neon(databaseUrl);
  }

  return cachedSql;
}
