import { ConversationsPageSkeleton } from "@/components/ui/skeletons";

export default function ConversationsLoading() {
  return (
    <div
      className="h-full"
      role="status"
      aria-busy="true"
      aria-label="Memuat daftar percakapan"
    >
      <ConversationsPageSkeleton />
    </div>
  );
}