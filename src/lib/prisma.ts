import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * 自動將 Supabase Session Pooler (:5432，上限僅 15 條連線，Vercel Serverless 極易撞頂)
 * 切換為 Transaction Pooler (:6543 + pgbouncer=true&connection_limit=1)，徹底消除 EMAXCONNSESSION 500 錯誤。
 */
function buildServerlessDatasourceUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;

  try {
    const parsed = new URL(raw);
    const isSupabasePooler = parsed.hostname.endsWith("pooler.supabase.com");
    if (isSupabasePooler) {
      if (parsed.port === "5432" || !parsed.port) {
        parsed.port = "6543";
      }
      if (!parsed.searchParams.has("pgbouncer")) {
        parsed.searchParams.set("pgbouncer", "true");
      }
      if (!parsed.searchParams.has("connection_limit")) {
        parsed.searchParams.set("connection_limit", "1");
      }
      if (!parsed.searchParams.has("pool_timeout")) {
        parsed.searchParams.set("pool_timeout", "20");
      }
      if (!parsed.searchParams.has("sslmode")) {
        parsed.searchParams.set("sslmode", "require");
      }
      return parsed.toString();
    }
  } catch {
    // 非標準 URL 格式時原樣回傳
  }
  return raw;
}

const datasourceUrl = buildServerlessDatasourceUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
