"use server";

import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  requireOwnedConversation,
  requireOwnedWorkspace,
} from "@/lib/auth/guards";
import { db } from "@/lib/db";
import {
  conversations,
  messages,
  type Conversation,
  type Message,
} from "@/lib/db/schema";
import {
  synthesizeResponse,
  type ChatMessage,
} from "@/lib/services/ai-synthesis.service";
import {
  getLatestUserQuery,
  prepareGroundingForQuery,
} from "@/lib/services/grounding.service";
import { consumeDailyQueryQuota } from "@/lib/services/usage.service";
import {
  ActionError,
  PROVIDER_BUSY_MESSAGE,
  toSafeErrorMessage,
} from "@/lib/errors";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export type SendMessageResult =
  | {
      success: true;
      data: { userMessage: Message; assistantMessage: Message };
    }
  | { success: false; error: string; userMessage?: Message };

export type ConversationWithPreview = Conversation & {
  lastMessage: {
    role: "user" | "assistant";
    content: string;
    createdAt: Date;
  } | null;
};

const DEFAULT_CONVERSATION_TITLES = new Set([
  "Percakapan Baru",
  "New Conversation",
]);

const TITLE_MAX_LENGTH = 60;

const MAX_HISTORY_MESSAGES = 20;

async function getConversationHistory(
  conversationId: string
): Promise<ChatMessage[]> {
  const rows = await db
    .select({ role: messages.role, content: messages.content })
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));

  return rows.slice(-MAX_HISTORY_MESSAGES).map((row) => ({
    role: row.role,
    content: row.content,
  }));
}

function truncateText(text: string, maxLength: number): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  if (oneLine.length <= maxLength) return oneLine;

  const truncated = oneLine.slice(0, maxLength - 3);
  const lastSpace = truncated.lastIndexOf(" ");
  const cutPoint = lastSpace > maxLength * 0.5 ? lastSpace : truncated.length;

  return `${truncated.slice(0, cutPoint)}...`;
}

function generateConversationTitle(firstMessage: string): string {
  const cleaned = firstMessage.replace(/\s+/g, " ").trim();
  const withoutQuotes = cleaned.replace(/^["'«»""]+|["'«»""]+$/gu, "");
  const withoutTrailingPunctuation = withoutQuotes.replace(/[?!.,;:]+$/u, "");

  let base = withoutTrailingPunctuation || cleaned;

  const firstSentence = base.match(/^(.+?[.!?])(?:\s|$)/u)?.[1];
  if (firstSentence) {
    const sentence = firstSentence.replace(/[.!?]+$/u, "").trim();
    if (sentence.length >= 10 && sentence.length <= TITLE_MAX_LENGTH - 5) {
      base = sentence;
    }
  }

  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
  return truncateText(capitalized, TITLE_MAX_LENGTH);
}

function isDefaultConversationTitle(title: string): boolean {
  return DEFAULT_CONVERSATION_TITLES.has(title.trim());
}

async function maybeUpdateConversationTitle(
  conversationId: string,
  workspaceId: string,
  currentTitle: string,
  firstUserMessage: string
): Promise<void> {
  if (!isDefaultConversationTitle(currentTitle)) return;

  const newTitle = generateConversationTitle(firstUserMessage);

  await db
    .update(conversations)
    .set({ title: newTitle })
    .where(eq(conversations.id, conversationId));

  revalidatePath(`/workspaces/${workspaceId}`);
  revalidatePath(`/workspaces/${workspaceId}/conversations/${conversationId}`);
}

export async function getConversations(
  workspaceId: string
): Promise<ActionResult<ConversationWithPreview[]>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    const conversationRows = await db
      .select()
      .from(conversations)
      .where(eq(conversations.workspaceId, workspaceId))
      .orderBy(desc(conversations.updatedAt));

    if (conversationRows.length === 0) {
      return { success: true, data: [] };
    }

    const conversationIds = conversationRows.map((c) => c.id);

    const messageRows = await db
      .select({
        conversationId: messages.conversationId,
        role: messages.role,
        content: messages.content,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(inArray(messages.conversationId, conversationIds))
      .orderBy(desc(messages.createdAt));

    const lastMessageByConversation = new Map<
      string,
      ConversationWithPreview["lastMessage"]
    >();

    for (const message of messageRows) {
      if (!lastMessageByConversation.has(message.conversationId)) {
        lastMessageByConversation.set(message.conversationId, {
          role: message.role,
          content: message.content,
          createdAt: message.createdAt,
        });
      }
    }

    const result: ConversationWithPreview[] = conversationRows.map(
      (conversation) => ({
        ...conversation,
        lastMessage: lastMessageByConversation.get(conversation.id) ?? null,
      })
    );

    return { success: true, data: result };
  } catch (error) {
    console.error("[getConversations]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat percakapan."),
    };
  }
}

/**
 * Mencari percakapan "kosong" yang bisa dipakai ulang di sebuah workspace:
 * masih berjudul default ("Percakapan Baru"/"New Conversation") DAN belum punya
 * pesan sama sekali. Dipakai agar klik berulang "Percakapan Baru" tidak
 * menumpuk row kosong ,  cukup arahkan ke yang sudah ada.
 *
 * Catatan: LEFT JOIN + isNull(messages.id) hanya cocok untuk percakapan tanpa
 * pesan (sisi join null). Mengembalikan yang terbaru bila ada lebih dari satu.
 */
async function findReusableEmptyConversationId(
  workspaceId: string
): Promise<string | null> {
  const [row] = await db
    .select({ id: conversations.id })
    .from(conversations)
    .leftJoin(messages, eq(messages.conversationId, conversations.id))
    .where(
      and(
        eq(conversations.workspaceId, workspaceId),
        inArray(conversations.title, Array.from(DEFAULT_CONVERSATION_TITLES)),
        isNull(messages.id)
      )
    )
    .orderBy(desc(conversations.updatedAt))
    .limit(1);

  return row?.id ?? null;
}

export async function createConversation(
  workspaceId: string,
  title?: string
): Promise<ActionResult<Conversation>> {
  try {
    await requireOwnedWorkspace(workspaceId);

    // TODO: Validasi input dengan Zod
    const conversationTitle = title?.trim() || "Percakapan Baru";

    const [conversation] = await db
      .insert(conversations)
      .values({
        workspaceId,
        title: conversationTitle,
      })
      .returning();

    revalidatePath(`/workspaces/${workspaceId}`);

    return { success: true, data: conversation };
  } catch (error) {
    console.error("[createConversation]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal membuat percakapan. Silakan coba lagi."
      ),
    };
  }
}

/**
 * Membuka percakapan baru dari tombol "Percakapan Baru".
 *
 * Strategi reuse: bila sudah ada percakapan default yang masih kosong, arahkan
 * ke situ alih-alih membuat row baru. Ini menjaga maksimal satu percakapan
 * kosong per workspace, sehingga klik berulang tidak menimbulkan clutter.
 */
export async function createConversationAndRedirect(
  workspaceId: string
): Promise<void> {
  let conversationId: string;

  try {
    await requireOwnedWorkspace(workspaceId);

    const reusableId = await findReusableEmptyConversationId(workspaceId);

    if (reusableId) {
      conversationId = reusableId;
    } else {
      const [conversation] = await db
        .insert(conversations)
        .values({ workspaceId, title: "Percakapan Baru" })
        .returning();
      conversationId = conversation.id;
      revalidatePath(`/workspaces/${workspaceId}`);
    }
  } catch (error) {
    if (error instanceof Error && error.message === ActionError.UNAUTHORIZED) {
      redirect("/login");
    }
    // Error tak terduga → biarkan membubung ke error boundary (main)/error.tsx.
    console.error("[createConversationAndRedirect]", error);
    throw error;
  }

  // redirect() di luar try/catch: ia melempar NEXT_REDIRECT yang tidak boleh
  // tertangkap oleh catch di atas.
  redirect(`/workspaces/${workspaceId}/conversations/${conversationId}`);
}

/**
 * Menghapus percakapan beserta pesannya (cascade via FK). Dipakai untuk
 * membersihkan percakapan kosong/usang dari list.
 */
export async function deleteConversation(
  conversationId: string,
  workspaceId: string
): Promise<ActionResult<void>> {
  try {
    // Ownership lewat join-up (Conversation→Workspace→userId); workspaceId
    // client tidak dipakai untuk verifikasi.
    await requireOwnedConversation(conversationId);

    await db.delete(conversations).where(eq(conversations.id, conversationId));

    revalidatePath(`/workspaces/${workspaceId}`);

    return { success: true, data: undefined };
  } catch (error) {
    console.error("[deleteConversation]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal menghapus percakapan. Silakan coba lagi."
      ),
    };
  }
}

/**
 * Wrapper untuk dipanggil langsung dari <form action> di list percakapan.
 * Argumen di-bind sebagai (workspaceId, conversationId).
 */
export async function deleteConversationAction(
  workspaceId: string,
  conversationId: string
): Promise<void> {
  const result = await deleteConversation(conversationId, workspaceId);

  if (!result.success) {
    if (result.error === ActionError.UNAUTHORIZED) {
      redirect("/login");
    }
    throw new Error(result.error);
  }
}

export async function getConversation(
  conversationId: string,
  workspaceId: string
): Promise<ActionResult<Conversation>> {
  try {
    const { conversation } = await requireOwnedConversation(conversationId);
    // Konsistensi: pastikan percakapan ini memang berada di workspace pada URL.
    if (conversation.workspaceId !== workspaceId) {
      throw new Error(ActionError.NOT_FOUND);
    }

    return { success: true, data: conversation };
  } catch (error) {
    console.error("[getConversation]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat percakapan."),
    };
  }
}

export async function getMessages(
  conversationId: string,
  workspaceId: string
): Promise<ActionResult<Message[]>> {
  try {
    const { conversation } = await requireOwnedConversation(conversationId);
    if (conversation.workspaceId !== workspaceId) {
      throw new Error(ActionError.NOT_FOUND);
    }

    const result = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(asc(messages.createdAt));

    return { success: true, data: result };
  } catch (error) {
    console.error("[getMessages]", error);
    return {
      success: false,
      error: toSafeErrorMessage(error, "Gagal memuat pesan."),
    };
  }
}

export async function sendMessage(
  conversationId: string,
  workspaceId: string,
  content: string
): Promise<SendMessageResult> {
  let userMessage: Message | undefined;

  try {
    const { conversation, workspace } = await requireOwnedConversation(
      conversationId
    );

    // TODO: Validasi input dengan Zod (panjang max, sanitasi)
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      return { success: false, error: "Pesan tidak boleh kosong." };
    }

    // GATE kuota (AD-2) ,  di chokepoint, SEBELUM menulis apa pun & sebelum
    // memanggil LLM. userId diambil dari workspace terverifikasi (bukan client).
    // Request yang ditolak tidak menyentuh DB pesan dan tidak menambah count.
    const quotaResult = await consumeDailyQueryQuota(workspace.userId);
    if (!quotaResult.success) {
      // Tanpa userMessage → bubble optimistik di client di-rollback.
      return { success: false, error: quotaResult.error };
    }

    const [insertedUserMessage] = await db
      .insert(messages)
      .values({
        conversationId,
        role: "user",
        content: trimmedContent,
      })
      .returning();

    userMessage = insertedUserMessage;

    await maybeUpdateConversationTitle(
      conversationId,
      workspaceId,
      conversation.title,
      trimmedContent
    );

    let aiContent: string;
    try {
      const history = await getConversationHistory(conversationId);
      const grounding = await prepareGroundingForQuery(trimmedContent, {
        workspaceId: conversation.workspaceId,
        conversationId,
      });
      aiContent = await synthesizeResponse(history, grounding, {
        conversationId,
        userId: workspace.userId,
      });
    } catch (aiError) {
      console.error("[sendMessage] AI synthesis failed:", aiError);
      revalidatePath(
        `/workspaces/${workspaceId}/conversations/${conversationId}`
      );
      revalidatePath(`/workspaces/${workspaceId}`);
      const providerBusy =
        aiError instanceof Error &&
        aiError.message === ActionError.PROVIDER_BUSY;
      return {
        success: false,
        error: providerBusy
          ? PROVIDER_BUSY_MESSAGE
          : "Maaf, asisten AI sedang tidak tersedia. Pesan Anda sudah tersimpan. Silakan coba lagi.",
        userMessage,
      };
    }

    const [assistantMessage] = await db
      .insert(messages)
      .values({
        conversationId,
        role: "assistant",
        content: aiContent,
      })
      .returning();

    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));

    // TODO: Generate judul via AI untuk pertanyaan yang lebih panjang/kompleks
    // TODO: Simpan metadata AI (model, sources, confidence) di V2
    // TODO: Stream respons AI ke client (SSE / useChat)

    revalidatePath(`/workspaces/${workspaceId}/conversations/${conversationId}`);
    revalidatePath(`/workspaces/${workspaceId}`);

    return { success: true, data: { userMessage, assistantMessage } };
  } catch (error) {
    console.error("[sendMessage]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal mengirim pesan. Silakan coba lagi."
      ),
      ...(userMessage ? { userMessage } : {}),
    };
  }
}

export type RegenerateMessageResult =
  | { success: true; data: Message }
  | { success: false; error: string };

export async function regenerateAssistantMessage(
  conversationId: string,
  workspaceId: string,
  assistantMessageId: string
): Promise<RegenerateMessageResult> {
  try {
    const { conversation, workspace } = await requireOwnedConversation(
      conversationId
    );
    if (conversation.workspaceId !== workspaceId) {
      throw new Error(ActionError.NOT_FOUND);
    }

    const [targetMessage] = await db
      .select()
      .from(messages)
      .where(
        and(
          eq(messages.id, assistantMessageId),
          eq(messages.conversationId, conversationId),
          eq(messages.role, "assistant")
        )
      )
      .limit(1);

    if (!targetMessage) {
      return { success: false, error: "Pesan tidak ditemukan" };
    }

    const [lastMessage] = await db
      .select({ id: messages.id })
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(1);

    if (!lastMessage || lastMessage.id !== assistantMessageId) {
      return {
        success: false,
        error: "Hanya respons AI terakhir yang dapat di-regenerate",
      };
    }

    // GATE kuota (AD-2) ,  regenerate juga memanggil LLM, jadi ikut dihitung.
    const quotaResult = await consumeDailyQueryQuota(workspace.userId);
    if (!quotaResult.success) {
      return {
        success: false,
        error: quotaResult.error,
      };
    }

    await db.delete(messages).where(eq(messages.id, assistantMessageId));

    let aiContent: string;
    try {
      const history = await getConversationHistory(conversationId);
      const userQuery = getLatestUserQuery(history);
      const grounding = await prepareGroundingForQuery(userQuery, {
        workspaceId: conversation.workspaceId,
        conversationId,
      });
      aiContent = await synthesizeResponse(history, grounding, {
        conversationId,
        userId: workspace.userId,
      });
    } catch (aiError) {
      console.error("[regenerateAssistantMessage] AI failed:", aiError);
      const providerBusy =
        aiError instanceof Error &&
        aiError.message === ActionError.PROVIDER_BUSY;
      return {
        success: false,
        error: providerBusy
          ? PROVIDER_BUSY_MESSAGE
          : "Maaf, asisten AI sedang tidak tersedia. Silakan coba lagi.",
      };
    }

    const [assistantMessage] = await db
      .insert(messages)
      .values({
        conversationId,
        role: "assistant",
        content: aiContent,
      })
      .returning();

    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));

    // TODO: Simpan versi respons sebelumnya untuk audit trail

    revalidatePath(`/workspaces/${workspaceId}/conversations/${conversationId}`);
    revalidatePath(`/workspaces/${workspaceId}`);

    return { success: true, data: assistantMessage };
  } catch (error) {
    console.error("[regenerateAssistantMessage]", error);
    return {
      success: false,
      error: toSafeErrorMessage(
        error,
        "Gagal regenerate respons. Silakan coba lagi."
      ),
    };
  }
}
