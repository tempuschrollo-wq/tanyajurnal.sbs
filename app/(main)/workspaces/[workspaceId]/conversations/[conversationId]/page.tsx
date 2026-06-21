import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { UsageQuotaBadge } from "@/components/chat/usage-quota-badge";
import {
  getConversation,
  getMessages,
} from "@/lib/actions/conversation.actions";
import { getDailyUsageStatusAction } from "@/lib/actions/usage.actions";
import { ChatPanel } from "./chat-panel";

interface ConversationPageProps {
  params: Promise<{
    workspaceId: string;
    conversationId: string;
  }>;
}

export default async function ConversationPage({
  params,
}: ConversationPageProps) {
  const { workspaceId, conversationId } = await params;

  const [conversationResult, messagesResult, usageResult] = await Promise.all([
    getConversation(conversationId, workspaceId),
    getMessages(conversationId, workspaceId),
    getDailyUsageStatusAction(),
  ]);

  if (!conversationResult.success) {
    if (conversationResult.error === "Unauthorized") {
      redirect("/login");
    }
    notFound();
  }

  if (!messagesResult.success) {
    if (messagesResult.error === "Unauthorized") {
      redirect("/login");
    }
    notFound();
  }

  const conversation = conversationResult.data;
  const messages = messagesResult.data;
  const quotaStatus = usageResult.success ? usageResult.data : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-gray-200 bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/workspaces/${workspaceId}`}
              className="text-sm text-gray-500 transition-colors hover:text-gray-700"
            >
              ← Kembali ke Percakapan
            </Link>
            <h2 className="mt-2 text-lg font-semibold text-gray-900">
              {conversation.title}
            </h2>
            <p className="text-sm text-gray-600">
              Tanyakan apa saja tentang paper akademik
            </p>
          </div>
          {quotaStatus && <UsageQuotaBadge status={quotaStatus} />}
        </div>
      </div>

      <ChatPanel
        workspaceId={workspaceId}
        conversationId={conversationId}
        messages={messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          createdAt: m.createdAt,
        }))}
        quotaStatus={quotaStatus}
      />
    </div>
  );
}
