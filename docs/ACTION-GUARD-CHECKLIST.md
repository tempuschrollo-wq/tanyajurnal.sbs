# Action Guard Audit (V0) ,  AD-1

**Invariant:** tidak ada satu pun Server Action turunan Workspace yang menyentuh
data tanpa guard kepemilikan di baris pertama `try`. `userId` **selalu** dari
session, tidak pernah dari argumen client.

**Kontrak guard** (`lib/auth/guards.ts`):

- `requireAuthenticatedUserId()` ,  userId dari session.
- `requireOwnedWorkspace(workspaceId)` → `Workspace` (root, join ke userId).
- `requireOwnedConversation(conversationId)` → `{ conversation, workspace }` (join NAIK Conversation→Workspace→userId).
- `requireOwnedSavedPaper(savedPaperId)` → `{ savedPaper, workspace }` (join NAIK SavedPaper→Workspace→userId).

Resolver turunan **hanya** menerima id entitasnya ,  `workspaceId` dari client
tidak dipakai untuk verifikasi (paling banter dipakai sebagai pengecekan
konsistensi path + revalidate).

---

## Tabel audit

Legenda: **Turunan WS** = apakah entitas bergantung pada Workspace. **R/W** =
read / write. Status: ✅ guarded, sesuai kontrak.

| # | Action | File | Entity disentuh | R/W | Turunan WS | Guard (baris pertama) | Status |
|---|--------|------|-----------------|-----|------------|-----------------------|--------|
| 1 | `createWorkspace` | workspace.actions | Workspace | W | ,  (root) | `requireAuthenticatedUserId` | ✅ |
| 2 | `getWorkspaces` | workspace.actions | Workspace | R | ,  (root) | `requireAuthenticatedUserId` (+ filter `userId`) | ✅ |
| 3 | `getWorkspace` | workspace.actions | Workspace | R | ✓ | `requireOwnedWorkspace` | ✅ |
| 4 | `archiveWorkspace` | workspace.actions | Workspace | W | ✓ | `requireOwnedWorkspace` | ✅ |
| 5 | `getConversations` | conversation.actions | Conversation, Message | R | ✓ | `requireOwnedWorkspace` | ✅ |
| 6 | `createConversation` | conversation.actions | Conversation | W | ✓ | `requireOwnedWorkspace` | ✅ |
| 7 | `createConversationAndRedirect` | conversation.actions | Conversation | W | ✓ | `requireOwnedWorkspace` | ✅ |
| 8 | `deleteConversation` | conversation.actions | Conversation (+Message cascade) | W | ✓ | `requireOwnedConversation` | ✅ |
| 9 | `deleteConversationAction` | conversation.actions | ,  | W | ✓ | delegasi → `deleteConversation` | ✅ |
| 10 | `getConversation` | conversation.actions | Conversation | R | ✓ | `requireOwnedConversation` (+ cek `workspaceId` path) | ✅ |
| 11 | `getMessages` | conversation.actions | Message | R | ✓ | `requireOwnedConversation` (+ cek `workspaceId` path) | ✅ |
| 12 | `sendMessage` | conversation.actions | Message, Conversation | W | ✓ | `requireOwnedConversation` → **quota gate** | ✅ |
| 13 | `regenerateAssistantMessage` | conversation.actions | Message, Conversation | W | ✓ | `requireOwnedConversation` → **quota gate** | ✅ |
| 14 | `searchWorkspacePapers` | search.actions | Search, Paper | W | ✓ | `requireOwnedWorkspace` | ✅ |
| 15 | `savePaperToWorkspace` | search.actions | Paper, SavedPaper | W | ✓ | `requireOwnedWorkspace` | ✅ |
| 16 | `getSavedSemanticIds` | search.actions | SavedPaper, Paper | R | ✓ | `requireOwnedWorkspace` | ✅ |
| 17 | `getSavedPapers` | search.actions | SavedPaper, Paper | R | ✓ | `requireOwnedWorkspace` | ✅ |
| 18 | `removeSavedPaper` | search.actions | SavedPaper | W | ✓ | `requireOwnedSavedPaper` | ✅ |
| 19 | `removeSavedPaperAction` | search.actions | ,  | W | ✓ | delegasi → `removeSavedPaper` | ✅ |
| 20 | `getDailyUsageStatusAction` | usage.actions | Usage | R | ,  (per user) | `requireAuthenticatedUserId` | ✅ |

---

## Catatan kontrak (untuk Cursor)

- **Single-arg resolver**: `getConversation`/`getMessages`/`regenerate` tetap
  menerima `workspaceId` dari path untuk **konsistensi URL** (assert
  `conversation.workspaceId === workspaceId`), bukan untuk otorisasi. Otorisasi
  100% dari `requireOwnedConversation(conversationId)` yang join ke `userId`.
- **Quota chokepoint**: hanya `sendMessage` & `regenerateAssistantMessage` yang
  memanggil LLM → keduanya memanggil `consumeDailyQueryQuota(workspace.userId)`
  **sebelum** menulis pesan / memanggil LLM. `searchWorkspacePapers` memanggil
  Semantic Scholar (bukan LLM berbayar) → tidak dihitung kuota (sesuai AD-2).
- **Workspace-scoped vs entity-scoped**: `savePaper`/`getSaved*` beroperasi pada
  daftar dalam satu workspace → `requireOwnedWorkspace` sudah benar. Hanya
  operasi pada satu SavedPaper spesifik (`removeSavedPaper`) yang pakai
  `requireOwnedSavedPaper`.
- **Read di Server Component (pages)**: invariant ini menutup IDOR di layer
  action. Page tetap wajib bercabang `Unauthorized → /login` dan
  `NOT_FOUND → notFound()`.

## Re-audit pasca-merge (R2)

- ✅ Satu `lib/auth/guards.ts` kanonik (single-arg JOIN-up + `requireOwnedSavedPaper`); tidak ada sisa versi 2-arg / `requireOwnedConversation(conversationId, workspaceId)` / nama lama. Semua 5 call-site conversation single-arg.
- ✅ **Services bukan Server Action** (`grounding.service`, `usage.service`, `semantic-scholar.service`, `db/papers`) tidak mengekspos entry tak-terguard: hanya dipanggil dari action yang sudah memanggil guard lebih dulu. `grounding.service` memakai `conversation.workspaceId` dari hasil guard (tepercaya), bukan argumen client.
- ✅ Schema `Message` tidak disentuh; grounding hanya di prompt.
