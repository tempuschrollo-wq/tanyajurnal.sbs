import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  EmptyStatePanel,
  ErrorStatePanel,
  PrimarySubmitButton,
} from "@/components/ui/page-states";
import { ConversationsPageSkeleton } from "@/components/ui/skeletons";
import {
  createConversationAndRedirect,
  getConversations,
  type ConversationWithPreview,
} from "@/lib/actions/conversation.actions";
import { DeleteConversationButton } from "./delete-conversation-button";
import { formatDateTime, formatRelativeTime } from "@/lib/date";

interface WorkspacePageProps {
  params: Promise<{
    workspaceId: string;
  }>;
}

const PREVIEW_MAX_LENGTH = 120;
const DEFAULT_TITLES = new Set(["Percakapan Baru", "New Conversation"]);

function truncateAtWord(text: string, maxLength: number): string {
  const oneLine = text.replace(/\s+/g, " ").trim();
  if (oneLine.length <= maxLength) return oneLine;

  const truncated = oneLine.slice(0, maxLength - 1);
  const lastSpace = truncated.lastIndexOf(" ");
  const cutPoint = lastSpace > maxLength * 0.5 ? lastSpace : truncated.length;

  return `${truncated.slice(0, cutPoint).trimEnd()}…`;
}

function formatDisplayTitle(
  title: string,
  hasMessages: boolean
): string {
  const trimmed = title.trim();
  if (DEFAULT_TITLES.has(trimmed) && !hasMessages) {
    return "Percakapan baru";
  }
  return trimmed;
}

function ConversationCard({
  conversation,
  workspaceId,
}: {
  conversation: ConversationWithPreview;
  workspaceId: string;
}) {
  const lastMessage = conversation.lastMessage;
  const hasMessages = Boolean(lastMessage);
  const isUntitled = DEFAULT_TITLES.has(conversation.title.trim());
  const isFromUser = lastMessage?.role === "user";
  const displayTitle = formatDisplayTitle(conversation.title, hasMessages);
  const activityTime = lastMessage?.createdAt ?? conversation.updatedAt;
  const previewText = lastMessage
    ? truncateAtWord(lastMessage.content, PREVIEW_MAX_LENGTH)
    : null;

  return (
    <article className="group relative rounded-xl border border-gray-200 bg-white transition-all duration-150 hover:border-blue-200 hover:bg-blue-50/20 hover:shadow-md dark:border-[var(--lj-border)] dark:bg-[var(--lj-surface)] dark:hover:border-[var(--lj-accent)]/40 dark:hover:bg-[var(--lj-surface2)]/50">
      <Link
        href={`/workspaces/${workspaceId}/conversations/${conversation.id}`}
        aria-label={`Buka percakapan: ${displayTitle}`}
        className="absolute inset-0 z-[1] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 dark:focus-visible:ring-[var(--lj-accent)]/50"
      />

      <div className="relative z-0 flex gap-3.5 p-4 sm:p-5 pointer-events-none">
        <div
          aria-hidden
          className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            lastMessage
              ? isFromUser
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600"
              : "border border-dashed border-gray-300 bg-gray-50 text-gray-400"
          }`}
        >
          {lastMessage ? (isFromUser ? "U" : "AI") : "·"}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3
              title={displayTitle}
              className={`line-clamp-2 text-[15px] font-semibold leading-snug transition-colors ${
                isUntitled && !hasMessages
                  ? "font-normal text-gray-400"
                  : "text-gray-900 group-hover:text-blue-700"
              }`}
            >
              {displayTitle}
            </h3>

            <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
              <time
                className="whitespace-nowrap text-xs text-gray-400 tabular-nums"
                dateTime={new Date(activityTime).toISOString()}
                title={formatDateTime(activityTime)}
              >
                {formatRelativeTime(activityTime)}
              </time>
              <span
                className="text-gray-300 transition-all group-hover:translate-x-0.5 group-hover:text-blue-500"
                aria-hidden
              >
                →
              </span>
            </div>
          </div>

          {previewText ? (
            <div className="mt-2.5 rounded-lg border border-gray-100 bg-gray-50/80 px-3 py-2.5">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isFromUser
                      ? "bg-blue-100 text-blue-700"
                      : "bg-white text-gray-600 ring-1 ring-gray-200"
                  }`}
                >
                  {isFromUser ? "Anda" : "AI Assistant"}
                </span>
                <span className="text-[11px] text-gray-400">pesan terakhir</span>
              </div>
              <p className="line-clamp-2 text-sm leading-relaxed text-gray-600">
                {previewText}
              </p>
            </div>
          ) : (
            <p className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-amber-200/80 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-amber-400" />
              Menunggu pesan pertama. Klik untuk mulai mengetik
            </p>
          )}
        </div>

        <DeleteConversationButton
          workspaceId={workspaceId}
          conversationId={conversation.id}
          displayTitle={displayTitle}
        />
      </div>
    </article>
  );
}

async function ConversationsContent({ workspaceId }: { workspaceId: string }) {
  const result = await getConversations(workspaceId);

  if (!result.success) {
    if (result.error === "Unauthorized") redirect("/login");
    if (result.error === "Workspace not found") notFound();

    return (
      <>
        <div className="shrink-0 border-b border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900">Percakapan</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <ErrorStatePanel
            title="Gagal memuat percakapan"
            description="Tidak dapat mengambil daftar percakapan. Muat ulang halaman atau kembali ke workspace."
            retryHref={`/workspaces/${workspaceId}`}
          />
        </div>
      </>
    );
  }

  const conversations = result.data;
  const isEmpty = conversations.length === 0;

  return (
    <>
      <div className="shrink-0 border-b border-gray-200 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Percakapan</h1>
            <p className="mt-1 text-sm text-gray-500">
              {isEmpty
                ? "Thread untuk bertanya dan menyimpan riwayat diskusi riset"
                : `${conversations.length} thread. Klik kartu untuk membuka`}
            </p>
          </div>
          {!isEmpty && (
            <form action={createConversationAndRedirect.bind(null, workspaceId)}>
              <PrimarySubmitButton>Percakapan Baru</PrimarySubmitButton>
            </form>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isEmpty ? (
          <EmptyStatePanel
            title="Belum ada percakapan"
            description="Mulai thread baru untuk bertanya tentang paper akademik, metodologi riset, atau topik skripsi. Judul percakapan akan otomatis dibuat dari pesan pertama Anda."
          >
            <form action={createConversationAndRedirect.bind(null, workspaceId)}>
              <PrimarySubmitButton>Mulai Percakapan Pertama</PrimarySubmitButton>
            </form>
          </EmptyStatePanel>
        ) : (
          <ul className="space-y-3" role="list">
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <ConversationCard
                  conversation={conversation}
                  workspaceId={workspaceId}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export default async function WorkspacePage({ params }: WorkspacePageProps) {
  const { workspaceId } = await params;

  return (
    <div className="flex h-full flex-col">
      <Suspense fallback={<ConversationsPageSkeleton />}>
        <ConversationsContent workspaceId={workspaceId} />
      </Suspense>
    </div>
  );
}
