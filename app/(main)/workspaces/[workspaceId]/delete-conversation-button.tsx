"use client";

import { deleteConversationAction } from "@/lib/actions/conversation.actions";

export function DeleteConversationButton({
  workspaceId,
  conversationId,
  displayTitle,
}: {
  workspaceId: string;
  conversationId: string;
  displayTitle: string;
}) {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const confirmed = window.confirm(
      `Hapus percakapan "${displayTitle}"?\n\nSemua pesan di thread ini akan dihapus permanen.`
    );

    if (!confirmed) {
      event.preventDefault();
    }
  }

  return (
    <form
      action={deleteConversationAction.bind(
        null,
        workspaceId,
        conversationId
      )}
      onSubmit={handleSubmit}
      className="relative z-10 shrink-0 self-start pointer-events-auto"
    >
      <button
        type="submit"
        aria-label={`Hapus percakapan ${displayTitle}`}
        className="rounded-md border border-transparent px-2.5 py-1.5 text-xs font-medium text-gray-400 opacity-0 transition-all group-hover:opacity-100 group-focus-within:opacity-100 hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
      >
        Hapus
      </button>
    </form>
  );
}
