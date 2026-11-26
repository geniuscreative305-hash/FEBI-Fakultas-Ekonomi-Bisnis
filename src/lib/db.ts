import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

declare global {
  // eslint-disable-next-line no-var
  var __febiNeonSql: NeonQueryFunction<false, false> | undefined;
}

/**
 * Global Singleton Neon Serverless SQL client (HTTP) untuk mencegah inisialisasi berulang
 * saat Next.js Hot Module Replacement (HMR) maupun serverless invocations di Vercel.
 */
export function getSql(): NeonQueryFunction<false, false> {
  if (!globalThis.__febiNeonSql) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('Environment variable DATABASE_URL (Neon PostgreSQL) belum diatur.');
    }
    globalThis.__febiNeonSql = neon(databaseUrl);
  }
  return globalThis.__febiNeonSql;
}

/**
 * Eksekusi SELECT menggunakan Parameterized Query ($1, $2, ...) Zero-Trust SQLi.
 */
export async function query<T = Record<string, unknown>>(
  sqlText: string,
  params: unknown[] = []
): Promise<T[]> {
  const sql = getSql();
  const rows = await sql.query(sqlText, params);
  return rows as T[];
}

/**
 * Eksekusi INSERT / UPDATE / DELETE menggunakan Parameterized Query ($1, $2, ...).
 */
export async function execute(
  sqlText: string,
  params: unknown[] = []
): Promise<{ rowCount: number }> {
  const sql = getSql();
  const result = await sql.query(sqlText, params, { fullResults: true });
  return { rowCount: result.rowCount ?? 0 };
}
