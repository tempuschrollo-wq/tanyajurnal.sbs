import type { DailyUsageStatus } from "@/lib/services/usage.service";

export function UsageQuotaBadge({
  status,
}: {
  status: DailyUsageStatus;
}) {
  const isNearLimit = status.count >= status.limit - 3 && !status.isLimitReached;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium tabular-nums ${
        status.isLimitReached
          ? "bg-red-50 text-red-700 ring-1 ring-red-200"
          : isNearLimit
            ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            : "bg-gray-100 text-gray-600"
      }`}
      title={
        status.isLimitReached
          ? status.limitMessage
          : "Kuota pertanyaan AI harian (reset tengah malam WIB)"
      }
    >
      {status.count}/{status.limit} hari ini
    </span>
  );
}
