"use server";

import { requireAuthenticatedUserId } from "@/lib/auth/guards";
import {
  getDailyUsageStatus,
  type DailyUsageStatus,
} from "@/lib/services/usage.service";
import { toSafeErrorMessage } from "@/lib/errors";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function getDailyUsageStatusAction(): Promise<
  ActionResult<DailyUsageStatus>
> {
  try {
    const userId = await requireAuthenticatedUserId();
    const status = await getDailyUsageStatus(userId);
    return { success: true, data: status };
  } catch (error) {
    console.error("[getDailyUsageStatusAction]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat kuota harian."),
    };
  }
}
