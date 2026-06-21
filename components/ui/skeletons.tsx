type SkeletonBlockProps = {
  className?: string;
};

function SkeletonBlock({ className = "" }: SkeletonBlockProps) {
  return <div className={`animate-pulse bg-gray-200 rounded ${className}`} />;
}

export function PageHeaderSkeleton({
  titleWidth = "w-48",
  subtitleWidth = "w-64",
}: {
  titleWidth?: string;
  subtitleWidth?: string;
}) {
  return (
    <div className="p-6 border-b border-gray-200 shrink-0">
      <SkeletonBlock className={`h-8 ${titleWidth} mb-2`} />
      <SkeletonBlock className={`h-4 ${subtitleWidth}`} />
    </div>
  );
}

export function WorkspacesPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <SkeletonBlock className="h-9 w-52" />
        <SkeletonBlock className="h-10 w-44 rounded-lg" />
      </div>
      <WorkspaceGridSkeleton />
    </div>
  );
}

export function WorkspaceGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="p-6 bg-white rounded-lg border border-gray-200"
        >
          <SkeletonBlock className="h-6 w-3/4 mb-3" />
          <SkeletonBlock className="h-4 w-1/2 mb-4" />
          <SkeletonBlock className="h-4 w-full mb-2" />
          <SkeletonBlock className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export function FormCardSkeleton() {
  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <SkeletonBlock className="h-4 w-36 mb-4" />
        <SkeletonBlock className="h-9 w-64 mb-2" />
        <SkeletonBlock className="h-4 w-full max-w-md" />
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
        <div>
          <SkeletonBlock className="h-4 w-16 mb-2" />
          <SkeletonBlock className="h-10 w-full rounded-lg" />
        </div>
        <div>
          <SkeletonBlock className="h-4 w-24 mb-2" />
          <SkeletonBlock className="h-24 w-full rounded-lg" />
        </div>
        <div className="flex gap-3">
          <SkeletonBlock className="h-10 w-36 rounded-lg" />
          <SkeletonBlock className="h-10 w-16 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ListCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-4 bg-white rounded-lg border border-gray-200"
        >
          <div className="flex justify-between gap-3 mb-3">
            <SkeletonBlock className="h-5 w-2/3" />
            <SkeletonBlock className="h-4 w-20" />
          </div>
          <SkeletonBlock className="h-16 w-full rounded-md mb-2" />
          <SkeletonBlock className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

export function SearchPageSkeleton() {
  return (
    <div className="h-full flex flex-col">
      <PageHeaderSkeleton titleWidth="w-40" subtitleWidth="w-72" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="flex gap-2">
          <SkeletonBlock className="h-11 flex-1 rounded-lg" />
          <SkeletonBlock className="h-11 w-20 rounded-lg shrink-0" />
        </div>
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-12">
          <SkeletonBlock className="h-5 w-40 mx-auto mb-2" />
          <SkeletonBlock className="h-4 w-64 mx-auto" />
        </div>
      </div>
    </div>
  );
}

export function SavedPapersPageSkeleton() {
  return (
    <div className="h-full flex flex-col">
      <PageHeaderSkeleton titleWidth="w-44" subtitleWidth="w-80" />
      <div className="flex-1 overflow-y-auto p-6">
        <ListCardSkeleton />
      </div>
    </div>
  );
}

export function ConversationListCardSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
      <div className="flex gap-3.5">
        <SkeletonBlock className="mt-0.5 h-11 w-11 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1">
          <div className="mb-2.5 flex items-start justify-between gap-3">
            <SkeletonBlock className="h-5 w-2/3" />
            <SkeletonBlock className="h-3 w-14 shrink-0" />
          </div>
          <div className="rounded-lg border border-gray-100 bg-gray-50/80 px-3 py-2.5">
            <SkeletonBlock className="mb-2 h-4 w-28" />
            <SkeletonBlock className="mb-1 h-4 w-full" />
            <SkeletonBlock className="h-4 w-4/5" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConversationsPageSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-col" aria-hidden>
      <div className="shrink-0 border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <SkeletonBlock className="h-8 w-44" />
            <SkeletonBlock className="mt-2 h-4 w-28" />
          </div>
          <SkeletonBlock className="h-10 w-40 shrink-0 rounded-lg" />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <ConversationListCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatBubbleSkeleton({
  align,
  lines,
  width,
  isFirst = false,
}: {
  align: "start" | "end";
  lines: number;
  width: string;
  isFirst?: boolean;
}) {
  const isUser = align === "end";

  return (
    <div
      className={`flex ${isUser ? "justify-end" : "justify-start"} ${
        isFirst ? "" : "mt-6"
      }`}
    >
      <div
        className={`flex max-w-[88%] gap-2.5 sm:max-w-[75%] ${
          isUser ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <SkeletonBlock className="mt-1 h-7 w-7 shrink-0 rounded-full" />
        <div className={`min-w-0 ${width}`}>
          <div
            className={`space-y-2 rounded-2xl px-4 py-2.5 ${
              isUser
                ? "rounded-br-md bg-blue-100"
                : "rounded-bl-md border border-gray-200 bg-white shadow-sm"
            }`}
          >
            {Array.from({ length: lines }).map((_, i) => (
              <SkeletonBlock
                key={i}
                className={`h-3.5 ${
                  i === lines - 1 ? "w-4/5" : "w-full"
                } ${isUser ? "bg-blue-200/80" : ""}`}
              />
            ))}
          </div>
          <SkeletonBlock className="mt-1 h-3 w-10" />
        </div>
      </div>
    </div>
  );
}

export function ConversationChatSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-col" aria-hidden>
      <div className="shrink-0 space-y-2 border-b border-gray-200 bg-white p-4">
        <SkeletonBlock className="h-4 w-40" />
        <SkeletonBlock className="h-6 w-56" />
        <SkeletonBlock className="h-4 w-72 max-w-full" />
      </div>

      <div className="flex-1 overflow-hidden bg-gray-50">
        <div className="mx-auto w-full max-w-3xl space-y-0 px-4 py-5 sm:px-6">
          <ChatBubbleSkeleton align="start" lines={3} width="w-[70%]" isFirst />
          <ChatBubbleSkeleton align="end" lines={2} width="w-[55%]" />
          <ChatBubbleSkeleton align="start" lines={4} width="w-[75%]" />
        </div>
      </div>

      <div className="shrink-0 border-t border-gray-200 bg-white p-4">
        <div className="mx-auto flex w-full max-w-3xl gap-2">
          <SkeletonBlock className="h-11 flex-1 rounded-xl" />
          <SkeletonBlock className="h-11 w-20 shrink-0 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
