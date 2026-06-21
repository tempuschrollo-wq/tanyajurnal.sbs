/**
 * Ownership guards — satu modul terpusat & auditable untuk semua Server Actions.
 *
 * Kontrak (AD-1):
 * - `userId` SELALU dari session, TIDAK PERNAH dari argumen client.
 * - Resolver turunan menerima HANYA id entitasnya lalu JOIN NAIK sampai User
 *   (Conversation→Workspace→userId, SavedPaper→Workspace→userId). Kepemilikan
 *   tidak pernah disimpulkan dari `workspaceId` yang dikirim client.
 * - Bila bukan milik user → lempar NOT_FOUND (not-found semantics): jangan
 *   bocorkan apakah resource ada tapi milik orang lain.
 *
 * Lihat docs/ACTION-GUARD-CHECKLIST.md untuk audit pemakaian.
 */

import { getServerSession } from "next-auth";
import { and, eq } from "drizzle-orm";
import { authOptions } from "@/lib/auth/config";
import { db } from "@/lib/db";
import {
  conversations,
  savedPapers,
  workspaces,
  type Conversation,
  type SavedPaper,
  type Workspace,
} from "@/lib/db/schema";
import { ActionError } from "@/lib/errors";

/** userId TERPERCAYA dari session. Sumber tunggal identitas. */
export async function requireAuthenticatedUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;

  if (!userId) {
    throw new Error(ActionError.UNAUTHORIZED);
  }

  return userId;
}

/**
 * Workspace milik user. Root object → diverifikasi langsung lewat userId.
 * Mempertahankan WORKSPACE_NOT_FOUND (legacy) karena beberapa page bercabang
 * spesifik ke notFound() berdasarkan nilai ini.
 */
export async function requireOwnedWorkspace(
  workspaceId: string
): Promise<Workspace> {
  const userId = await requireAuthenticatedUserId();

  const [workspace] = await db
    .select()
    .from(workspaces)
    .where(and(eq(workspaces.id, workspaceId), eq(workspaces.userId, userId)))
    .limit(1);

  if (!workspace) {
    throw new Error(ActionError.WORKSPACE_NOT_FOUND);
  }

  return workspace;
}

/**
 * Conversation milik user — JOIN NAIK Conversation→Workspace→userId.
 * Hanya butuh conversationId; tidak menerima workspaceId dari client.
 */
export async function requireOwnedConversation(
  conversationId: string
): Promise<{ conversation: Conversation; workspace: Workspace }> {
  const userId = await requireAuthenticatedUserId();

  const [row] = await db
    .select({ conversation: conversations, workspace: workspaces })
    .from(conversations)
    .innerJoin(workspaces, eq(conversations.workspaceId, workspaces.id))
    .where(
      and(eq(conversations.id, conversationId), eq(workspaces.userId, userId))
    )
    .limit(1);

  if (!row) {
    throw new Error(ActionError.NOT_FOUND);
  }

  return row;
}

/**
 * SavedPaper milik user — JOIN NAIK SavedPaper→Workspace→userId.
 * Hanya butuh savedPaperId; tidak menerima workspaceId dari client.
 */
export async function requireOwnedSavedPaper(
  savedPaperId: string
): Promise<{ savedPaper: SavedPaper; workspace: Workspace }> {
  const userId = await requireAuthenticatedUserId();

  const [row] = await db
    .select({ savedPaper: savedPapers, workspace: workspaces })
    .from(savedPapers)
    .innerJoin(workspaces, eq(savedPapers.workspaceId, workspaces.id))
    .where(
      and(eq(savedPapers.id, savedPaperId), eq(workspaces.userId, userId))
    )
    .limit(1);

  if (!row) {
    throw new Error(ActionError.NOT_FOUND);
  }

  return row;
}
