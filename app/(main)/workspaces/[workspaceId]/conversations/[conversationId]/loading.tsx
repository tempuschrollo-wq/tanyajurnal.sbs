import { ConversationChatSkeleton } from "@/components/ui/skeletons";

export default function ConversationLoading() {
  return (
    <div
      className="h-full min-h-0"
      role="status"
      aria-busy="true"
      aria-label="Memuat percakapan"
    >
      <ConversationChatSkeleton />
    </div>
  );
}