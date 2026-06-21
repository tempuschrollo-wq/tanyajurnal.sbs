"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import {
  requireAuthenticatedUserId,
  requireOwnedWorkspace,
} from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { workspaces, type Workspace } from "@/lib/db/schema";
import { toSafeErrorMessage } from "@/lib/errors";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function createWorkspace(
  title: string,
  description?: string
): Promise<ActionResult<Workspace>> {
  try {
    const userId = await requireAuthenticatedUserId();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return { success: false, error: "Judul workspace wajib diisi" };
    }

    const [workspace] = await db
      .insert(workspaces)
      .values({
        userId,
        title: trimmedTitle,
        description: description?.trim() || null,
      })
      .returning();

    revalidatePath("/workspaces");

    return { success: true, data: workspace };
  } catch (error) {
    console.error("[createWorkspace]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal membuat workspace. Silakan coba lagi."
      ),
    };
  }
}

export async function getWorkspaces(): Promise<ActionResult<Workspace[]>> {
  try {
    const userId = await requireAuthenticatedUserId();

    const result = await db
      .select()
      .from(workspaces)
      .where(
        and(eq(workspaces.userId, userId), eq(workspaces.archived, false))
      )
      .orderBy(desc(workspaces.updatedAt));

    return { success: true, data: result };
  } catch (error) {
    console.error("[getWorkspaces]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat workspace."),
    };
  }
}

export async function getWorkspace(
  workspaceId: string
): Promise<ActionResult<Workspace>> {
  try {
    const workspace = await requireOwnedWorkspace(workspaceId);
    return { success: true, data: workspace };
  } catch (error) {
    console.error("[getWorkspace]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat workspace."),
    };
  }
}

export async function archiveWorkspace(
  workspaceId: string
): Promise<ActionResult<Workspace>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    const userId = await requireAuthenticatedUserId();

    const [workspace] = await db
      .update(workspaces)
      .set({ archived: true })
      .where(
        and(
          eq(workspaces.id, workspaceId),
          eq(workspaces.userId, userId),
          eq(workspaces.archived, false)
        )
      )
      .returning();

    if (!workspace) {
      return {
        success: false,
        error: "Workspace tidak ditemukan atau sudah diarsipkan",
      };
    }

    revalidatePath("/workspaces");
    revalidatePath(`/workspaces/${workspaceId}`);

    return { success: true, data: workspace };
  } catch (error) {
    console.error("[archiveWorkspace]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal mengarsipkan workspace. Silakan coba lagi."
      ),
    };
  }
}
