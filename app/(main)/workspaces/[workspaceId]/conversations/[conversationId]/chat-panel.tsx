"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { EmptyStatePanel } from "@/components/ui/page-states";
import {
  regenerateAssistantMessage,
  sendMessage,
} from "@/lib/actions/conversation.actions";
import type { DailyUsageStatus } from "@/lib/services/usage.service";
import { ActionError, toUserMessage } from "@/lib/errors";
import { LocalTime } from "@/components/ui/local-time";

export type ChatMessageItem = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string | Date;
};

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

function MessageActions({
  content,
  showRegenerate,
  isRegeneratingThis,
  isBusy,
  align,
  onRegenerate,
}: {
  content: string;
  showRegenerate: boolean;
  isRegeneratingThis: boolean;
  isBusy: boolean;
  align: "left" | "right";
  onRegenerate?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function handleCopy() {
    setCopyError(false);
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError(true);
      setTimeout(() => setCopyError(false), 2000);
    }
  }

  return (
    <div
      className={`flex items-center gap-0.5 mt-2 opacity-0 group-hover/message:opacity-100 focus-within:opacity-100 transition-opacity ${
        align === "right" ? "justify-end" : "justify-start"
      }`}
    >
      <button
        type="button"
        onClick={handleCopy}
        disabled={isBusy}
        aria-label="Salin pesan"
        className="text-xs font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 disabled:opacity-40 px-2 py-1 rounded-md transition-colors"
      >
        {copied ? "Tersalin!" : copyError ? "Gagal menyalin" : "Salin"}
      </button>
      {showRegenerate && onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          disabled={isBusy}
          aria-label="Buat ulang respons AI"
          className="text-xs font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100 disabled:opacity-40 px-2 py-1 rounded-md transition-colors"
        >
          {isRegeneratingThis ? "Membuat ulang..." : "Buat ulang"}
        </button>
      )}
    </div>
  );
}

function MessageBubble({
  message,
  isUser,
  isLastAssistant,
  isRegeneratingThis,
  isBusy,
  isFirstInGroup,
  spacingClass,
  onRegenerate,
}: {
  message: ChatMessageItem;
  isUser: boolean;
  isLastAssistant: boolean;
  isRegeneratingThis: boolean;
  isBusy: boolean;
  isFirstInGroup: boolean;
  spacingClass: string;
  onRegenerate?: () => void;
}) {
  return (
    <div
      className={`group/message flex ${isUser ? "justify-end" : "justify-start"} ${spacingClass}`}
    >
      <div
        className={`flex max-w-[88%] sm:max-w-[75%] gap-2.5 ${
          isUser ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <div
          className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold mt-1 ${
            isUser ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"
          } ${isFirstInGroup ? "visible" : "invisible"}`}
        >
          {isUser ? "U" : "AI"}
        </div>

        <div
          className={`min-w-0 flex flex-col ${
            isUser ? "items-end" : "items-start"
          }`}
        >
          <div
            className={`rounded-2xl px-4 py-2.5 text-[15px] leading-[1.6] whitespace-pre-wrap break-words ${
              isUser
                ? "bg-blue-600 text-white rounded-br-md"
                : "bg-white text-gray-900 border border-gray-200 shadow-sm rounded-bl-md"
            }`}
          >
            {message.content}
          </div>

          <LocalTime
            date={message.createdAt}
            className={`block text-[11px] text-gray-400 mt-1 px-1 tabular-nums ${
              isUser ? "text-right" : "text-left"
            }`}
          />

          <MessageActions
            content={message.content}
            showRegenerate={!isUser && isLastAssistant}
            isRegeneratingThis={isRegeneratingThis}
            isBusy={isBusy}
            align={isUser ? "right" : "left"}
            onRegenerate={onRegenerate}
          />
        </div>
      </div>
    </div>
  );
}

function ChatEmptyState() {
  return (
    <EmptyStatePanel
      title="Percakapan dimulai di sini"
      description="Ketik pertanyaan di bawah — misalnya ringkasan paper, perbedaan metode penelitian, atau saran referensi untuk topik skripsi Anda."
      variant="muted"
    />
  );
}

function AiTypingIndicator({
  label = "AI sedang menjawab...",
}: {
  label?: string;
}) {
  return (
    <div className="flex justify-start mt-5" role="status" aria-live="polite">
      <div className="flex max-w-[88%] sm:max-w-[75%] gap-2.5">
        <div className="w-7 h-7 shrink-0 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600 mt-1 animate-pulse">
          AI
        </div>
        <div className="rounded-2xl rounded-bl-md px-4 py-3 bg-white border border-blue-100 shadow-sm ring-1 ring-blue-50">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600 shrink-0" />
            <span>{label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BusyStatusBar({ label }: { label: string }) {
  return (
    <div
      className="flex items-center justify-center gap-2 py-2 px-4 mx-auto max-w-3xl text-sm text-blue-700 bg-blue-50 border border-blue-100 rounded-lg"
      role="status"
      aria-live="polite"
    >
      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600 shrink-0" />
      {label}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 min-h-[200px] py-8 px-2 w-full">
      <ChatEmptyState />
    </div>
  );
}

interface MessageInputProps {
  workspaceId: string;
  conversationId: string;
  isBusy: boolean;
  busyLabel: string;
  isQuotaReached: boolean;
  quotaLimitMessage: string;
  onLoadingChange: (loading: boolean) => void;
  onOptimisticSend: (content: string) => void;
  onSendFailed: () => void;
}

function MessageInput({
  workspaceId,
  conversationId,
  isBusy,
  busyLabel,
  isQuotaReached,
  quotaLimitMessage,
  onLoadingChange,
  onOptimisticSend,
  onSendFailed,
}: MessageInputProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const content = formData.get("content") as string;

    if (!content?.trim()) {
      setError("Pesan tidak boleh kosong.");
      return;
    }

    onOptimisticSend(content.trim());
    onLoadingChange(true);
    event.currentTarget.reset();

    try {
      const result = await sendMessage(
        conversationId,
        workspaceId,
        content
      );

      if (!result.success) {
        if (result.error === ActionError.UNAUTHORIZED) {
          router.push("/login");
          return;
        }
        setError(
          toUserMessage(result.error, "Gagal mengirim pesan. Silakan coba lagi.")
        );
        if (!result.userMessage) {
          onSendFailed();
        }
        if (result.userMessage) {
          router.refresh();
        }
        return;
      }

      router.refresh();
    } catch {
      setError("Gagal mengirim pesan. Silakan coba lagi.");
      onSendFailed();
    } finally {
      onLoadingChange(false);
    }
  }

  const inputDisabled = isBusy || isQuotaReached;

  return (
    <form
      onSubmit={handleSubmit}
      className="shrink-0 border-t border-gray-200 bg-white p-4"
    >
      {isQuotaReached && (
        <p
          role="status"
          className="mx-auto mb-3 max-w-3xl rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          {quotaLimitMessage}
        </p>
      )}
      {error && (
        <p role="alert" className="mx-auto mb-2 max-w-3xl text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="mx-auto flex w-full max-w-3xl gap-2">
        <input
          name="content"
          type="text"
          placeholder={
            isQuotaReached
              ? "Kuota harian habis"
              : isBusy
                ? busyLabel
                : "Tanyakan sesuatu tentang paper akademik..."
          }
          disabled={inputDisabled}
          className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
        />
        <button
          type="submit"
          disabled={inputDisabled}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isBusy && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          )}
          Kirim
        </button>
      </div>
    </form>
  );
}

interface ChatPanelProps {
  workspaceId: string;
  conversationId: string;
  messages: ChatMessageItem[];
  quotaStatus: DailyUsageStatus | null;
}

export function ChatPanel({
  workspaceId,
  conversationId,
  messages,
  quotaStatus,
}: ChatPanelProps) {
  const router = useRouter();
  const [isSending, setIsSending] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [regenerateError, setRegenerateError] = useState<string | null>(null);
  const [optimisticMessage, setOptimisticMessage] =
    useState<ChatMessageItem | null>(null);
  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  const isBusy = isSending || isRegenerating;
  const isQuotaReached = quotaStatus?.isLimitReached ?? false;
  const quotaLimitMessage = quotaStatus?.limitMessage ?? "";

  const lastAssistantMessageId = [...messages]
    .reverse()
    .find((m) => m.role === "assistant")?.id;

  const displayMessages = useMemo(() => {
    let list = optimisticMessage ? [...messages, optimisticMessage] : [...messages];

    if (isRegenerating && regeneratingId) {
      list = list.filter((m) => m.id !== regeneratingId);
    }

    return list;
  }, [messages, optimisticMessage, isRegenerating, regeneratingId]);

  const showEmpty =
    displayMessages.length === 0 && !isBusy && !optimisticMessage;

  const busyLabel = isRegenerating
    ? "Tunggu, AI sedang membuat ulang respons..."
    : "Mencari sumber paper dan menjawab...";

  function scrollToBottom(behavior: ScrollBehavior = "smooth") {
    scrollAnchorRef.current?.scrollIntoView({ behavior, block: "end" });
  }

  useEffect(() => {
    scrollToBottom(displayMessages.length <= 1 ? "instant" : "smooth");
  }, [displayMessages, isBusy]);

  useEffect(() => {
    setOptimisticMessage(null);
  }, [messages]);

  function handleOptimisticSend(content: string) {
    setRegenerateError(null);
    setOptimisticMessage({
      id: "optimistic",
      role: "user",
      content,
      createdAt: new Date(),
    });
    setTimeout(() => scrollToBottom("smooth"), 0);
  }

  function handleSendFailed() {
    setOptimisticMessage(null);
  }

  async function handleRegenerate(assistantMessageId: string) {
    setRegenerateError(null);
    setRegeneratingId(assistantMessageId);
    setIsRegenerating(true);

    try {
      const result = await regenerateAssistantMessage(
        conversationId,
        workspaceId,
        assistantMessageId
      );

      if (!result.success) {
        if (result.error === ActionError.UNAUTHORIZED) {
          router.push("/login");
          return;
        }
        setRegenerateError(
          toUserMessage(
            result.error,
            "Gagal membuat ulang respons. Silakan coba lagi."
          )
        );
        return;
      }

      router.refresh();
    } catch {
      setRegenerateError("Gagal membuat ulang respons. Silakan coba lagi.");
    } finally {
      setIsRegenerating(false);
      setRegeneratingId(null);
    }
  }

  return (
    <>
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-5 min-h-full flex flex-col">
          {showEmpty ? (
            <EmptyState />
          ) : (
            <div className="flex flex-col pb-2">
              {displayMessages.map((message, index) => {
                const isUser = message.role === "user";
                const prev = displayMessages[index - 1];
                const isFirstInGroup =
                  !prev || prev.role !== message.role;
                const isLastAssistant =
                  message.role === "assistant" &&
                  message.id === lastAssistantMessageId &&
                  !isRegenerating;
                const spacingClass =
                  index === 0 ? "" : isFirstInGroup ? "mt-6" : "mt-1.5";

                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isUser={isUser}
                    isLastAssistant={isLastAssistant}
                    isRegeneratingThis={
                      isRegenerating && regeneratingId === message.id
                    }
                    isBusy={isBusy}
                    isFirstInGroup={isFirstInGroup}
                    spacingClass={spacingClass}
                    onRegenerate={
                      isLastAssistant && !isQuotaReached
                        ? () => handleRegenerate(message.id)
                        : undefined
                    }
                  />
                );
              })}

              {isSending && (
                <AiTypingIndicator label="Mencari sumber paper dan menjawab..." />
              )}
              {isRegenerating && (
                <AiTypingIndicator label="AI sedang membuat ulang respons..." />
              )}
            </div>
          )}

          {regenerateError && (
            <p
              role="alert"
              className="text-sm text-red-600 text-center px-4 mt-4"
            >
              {regenerateError}
            </p>
          )}

          <div ref={scrollAnchorRef} className="h-px shrink-0" aria-hidden />
        </div>
      </div>

      {isBusy && (
        <div className="px-4 pb-2 bg-white border-t border-gray-100">
          <BusyStatusBar
            label={
              isRegenerating
                ? "AI sedang membuat ulang respons terakhir..."
                : "AI sedang memproses pertanyaan Anda..."
            }
          />
        </div>
      )}

      <MessageInput
        workspaceId={workspaceId}
        conversationId={conversationId}
        isBusy={isBusy}
        busyLabel={busyLabel}
        isQuotaReached={isQuotaReached}
        quotaLimitMessage={quotaLimitMessage}
        onLoadingChange={setIsSending}
        onOptimisticSend={handleOptimisticSend}
        onSendFailed={handleSendFailed}
      />

      {/* TODO: Real-time updates (polling / websocket) */}
      {/* TODO: Scroll-to-bottom button saat user scroll ke atas */}
    </>
  );
}
