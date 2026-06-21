import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getWorkspace } from "@/lib/actions/workspace.actions";

interface WorkspaceLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    workspaceId: string;
  }>;
}

const NAV_ITEMS = [
  {
    label: "Percakapan",
    segment: "",
    href: (workspaceId: string) => `/workspaces/${workspaceId}`,
  },
  {
    label: "Cari Paper",
    segment: "search",
    href: (workspaceId: string) => `/workspaces/${workspaceId}/search`,
  },
  {
    label: "Paper Tersimpan",
    segment: "saved-papers",
    href: (workspaceId: string) => `/workspaces/${workspaceId}/saved-papers`,
  },
] as const;

export default async function WorkspaceLayout({
  children,
  params,
}: WorkspaceLayoutProps) {
  const { workspaceId } = await params;
  const result = await getWorkspace(workspaceId);

  if (!result.success) {
    if (result.error === "Unauthorized") {
      redirect("/login");
    }
    notFound();
  }

  const workspace = result.data;

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      <aside className="w-64 shrink-0 bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <Link
            href="/workspaces"
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            ← Semua Workspace
          </Link>
          <h2 className="mt-3 text-lg font-semibold text-gray-900 leading-snug">
            {workspace.title}
          </h2>
          {workspace.description && (
            <p className="mt-1 text-sm text-gray-600 line-clamp-2">
              {workspace.description}
            </p>
          )}
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.segment || "conversations"}
              href={item.href(workspaceId)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-200">
          {/* TODO: Workspace settings (edit title, description, archive) */}
          {/* TODO: Invite member / share workspace (V1+) */}
          {/* TODO: Workspace activity / audit log */}
        </div>
      </aside>

      <div className="flex-1 min-w-0 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
