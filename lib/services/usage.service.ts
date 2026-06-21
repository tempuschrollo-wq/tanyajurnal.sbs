import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { usage } from "@/lib/db/schema";
import { QUOTA_EXCEEDED_MESSAGE } from "@/lib/errors";

/**
 * Kuota Free tier (FINAL): 10 query AI per hari, reset tengah malam WIB.
 * SATU sumber kebenaran untuk limit harian free tier; jangan sebar angka.
 */
export const DAILY_QUERY_LIMIT = 10;

/** Pesan kuota tunggal, bersumber dari taksonomi error terpusat (lib/errors). */
export const USAGE_LIMIT_MESSAGE = QUOTA_EXCEEDED_MESSAGE;

export type DailyUsageStatus = {
  count: number;
  limit: number;
  periodKey: string;
  isLimitReached: boolean;
  limitMessage: string;
};

/**
 * periodKey harian dalam zona Asia/Jakarta (reset tengah malam WIB).
 * Format AD-2: "daily:YYYY-MM-DD". Prefix "daily:" menamespace periode agar
 * tipe lain (mis. "monthly:") bisa ditambah tanpa bentrok.
 */
export function getDailyPeriodKey(date = new Date()): string {
  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return `daily:${ymd}`;
}

export async function getDailyUsageStatus(
  userId: string
): Promise<DailyUsageStatus> {
  const periodKey = getDailyPeriodKey();
  const limit = DAILY_QUERY_LIMIT;

  const [row] = await db
    .select({ count: usage.count })
    .from(usage)
    .where(and(eq(usage.userId, userId), eq(usage.periodKey, periodKey)))
    .limit(1);

  const count = row?.count ?? 0;
  const isLimitReached = count >= limit;

  return {
    count,
    limit,
    periodKey,
    isLimitReached,
    limitMessage: USAGE_LIMIT_MESSAGE,
  };
}

type ConsumeQuotaResult =
  | { success: true; count: number; limit: number }
  | { success: false; error: string; count: number; limit: number };

/**
 * Atomik: increment count hanya jika masih di bawah limit.
 * Dipanggil tepat sebelum pemanggilan LLM.
 */
export async function consumeDailyQueryQuota(
  userId: string
): Promise<ConsumeQuotaResult> {
  const periodKey = getDailyPeriodKey();
  const limit = DAILY_QUERY_LIMIT;

  const result = await db.execute<{ count: number }>(sql`
    INSERT INTO usage (user_id, period_key, count)
    VALUES (${userId}::uuid, ${periodKey}, 1)
    ON CONFLICT (user_id, period_key)
    DO UPDATE SET count = usage.count + 1
    WHERE usage.count < ${limit}
    RETURNING count
  `);

  const rows = Array.isArray(result)
    ? result
    : ((result as { rows?: { count: number }[] }).rows ?? []);

  const count = rows[0]?.count;

  if (count === undefined) {
    const status = await getDailyUsageStatus(userId);
    return {
      success: false,
      error: USAGE_LIMIT_MESSAGE,
      count: status.count,
      limit: status.limit,
    };
  }

  return { success: true, count, limit };
}
