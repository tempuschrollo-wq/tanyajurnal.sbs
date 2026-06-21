import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  boolean,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type { AdapterAccount } from "next-auth/adapters";

/**
 * TanyaJurnal ,  Database Schema (V0)
 * Sumber kebenaran: docs/ERD.md (Revisi 1.1)
 *
 * Prinsip:
 * - Workspace adalah ROOT object. Semua aktivitas riset (conversation,
 *   search, saved paper) tergantung pada sebuah Workspace.
 * - Semua PK memakai UUID (defaultRandom()).
 * - onDelete: "cascade" dipakai mengikuti arah kepemilikan agar tidak ada
 *   baris yatim (orphan) ketika parent dihapus.
 * - Index ditambahkan di semua kolom Foreign Key karena kolom-kolom ini
 *   selalu dipakai sebagai filter (WHERE workspaceId = ...) dan join.
 */

// =====================================================================
// Enums
// =====================================================================

/**
 * Peran pengirim sebuah Message.
 * ERD V0 hanya mengenal "user" dan "assistant" (tanpa "system").
 * Disimpan sebagai Postgres enum agar nilai tervalidasi di level DB.
 */
export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);

// =====================================================================
// Tables
// =====================================================================

/**
 * User ,  akun pengguna.
 * Terintegrasi dengan Auth.js via DrizzleAdapter (accounts, sessions, verification_tokens).
 */
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified"),
  // PENTING: name & image dibuat NULLABLE agar selaras dengan kontrak
  // AdapterUser milik Auth.js. createUser() mengisi kolom ini dari profil
  // provider; tidak semua provider (mis. Email magic-link) mengirim `name`,
  // sehingga notNull akan menyebabkan insert gagal saat sign-up.
  name: text("name"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

/**
 * Auth.js ,  OAuth account linkage (Google, dll).
 * Diperlukan oleh DrizzleAdapter; jangan di-query langsung dari app logic.
 */
export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // $type menyelaraskan kolom dengan union type Auth.js ("oauth" | "oidc" | "email" | "webauthn")
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => ({
    providerAccountPk: primaryKey({
      columns: [table.provider, table.providerAccountId],
    }),
    userIdIdx: index("accounts_user_id_idx").on(table.userId),
  })
);

/**
 * Auth.js ,  database session store.
 * Cookie browser berisi sessionToken opak yang menunjuk ke baris ini.
 */
export const sessions = pgTable(
  "sessions",
  {
    sessionToken: text("session_token").notNull().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires").notNull(),
  },
  (table) => ({
    userIdIdx: index("sessions_user_id_idx").on(table.userId),
  })
);

/**
 * Auth.js ,  token verifikasi email (opsional di V0 karena pakai Google OAuth).
 */
export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires").notNull(),
  },
  (table) => ({
    identifierTokenPk: primaryKey({
      columns: [table.identifier, table.token],
    }),
  })
);

/**
 * Workspace ,  ROOT object. Dimiliki oleh satu User.
 * `archived` dipakai untuk soft-archive (bukan hapus permanen).
 */
export const workspaces = pgTable(
  "workspaces",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    archived: boolean("archived").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdIdx: index("workspaces_user_id_idx").on(table.userId),
  })
);

/**
 * Conversation ,  thread percakapan di dalam sebuah Workspace.
 */
export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    workspaceIdIdx: index("conversations_workspace_id_idx").on(
      table.workspaceId
    ),
  })
);

/**
 * Message ,  satu pesan dalam Conversation.
 * Bersifat immutable di V0 → hanya punya createdAt (tanpa updatedAt).
 */
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: messageRoleEnum("role").notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    conversationIdIdx: index("messages_conversation_id_idx").on(
      table.conversationId
    ),
  })
);

/**
 * Search ,  riwayat query pencarian paper.
 * Terikat ke Workspace (wajib). `conversationId` NULLABLE karena user
 * bisa melakukan search dari luar konteks sebuah conversation.
 */
export const searches = pgTable(
  "searches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    conversationId: uuid("conversation_id").references(
      () => conversations.id,
      { onDelete: "set null" }
    ),
    query: text("query").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    workspaceIdIdx: index("searches_workspace_id_idx").on(table.workspaceId),
    conversationIdIdx: index("searches_conversation_id_idx").on(
      table.conversationId
    ),
  })
);

/**
 * Paper ,  cache metadata paper (sumber: Semantic Scholar).
 * Entitas global (tidak dimiliki workspace) agar bisa di-share via SavedPaper.
 * Immutable cache → hanya createdAt.
 *
 * AD-3: `semanticId` unik (unique index) untuk upsert aman saat search.
 */
export const papers = pgTable(
  "papers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    semanticId: text("semantic_id").notNull(),
    title: text("title").notNull(),
    authors: jsonb("authors").$type<string[]>().notNull(), // array nama author (V0)
    abstract: text("abstract"),
    year: integer("year"),
    venue: text("venue"),
    pdfUrl: text("pdf_url"),
    doi: text("doi"),
    citationCount: integer("citation_count"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    semanticIdIdx: uniqueIndex("papers_semantic_id_idx").on(table.semanticId),
  })
);

/**
 * SavedPaper ,  junction table Workspace ⇄ Paper.
 * Satu paper bisa disimpan di banyak workspace; unique (workspaceId, paperId)
 * mencegah paper yang sama tersimpan dua kali di workspace yang sama.
 *
 * AD-3 onDelete:
 * - workspaceId → workspaces: CASCADE
 * - paperId → papers: RESTRICT (paper global tidak ikut terhapus)
 */
export const savedPapers = pgTable(
  "saved_papers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    paperId: uuid("paper_id")
      .notNull()
      .references(() => papers.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    workspaceIdIdx: index("saved_papers_workspace_id_idx").on(
      table.workspaceId
    ),
    paperIdIdx: index("saved_papers_paper_id_idx").on(table.paperId),
    workspacePaperUnique: uniqueIndex("saved_papers_workspace_paper_idx").on(
      table.workspaceId,
      table.paperId
    ),
  })
);

/**
 * Usage ,  counter kuota query AI per user per periode (harian, WIB).
 * AD-7: unik (userId, periodKey); periodKey format YYYY-MM-DD (Asia/Jakarta).
 */
export const usage = pgTable(
  "usage",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    periodKey: text("period_key").notNull(),
    count: integer("count").notNull().default(0),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.periodKey] }),
  })
);

// =====================================================================
// Relations (Drizzle relational queries)
// =====================================================================

export const usersRelations = relations(users, ({ many }) => ({
  workspaces: many(workspaces),
  accounts: many(accounts),
  sessions: many(sessions),
  usage: many(usage),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  user: one(users, {
    fields: [workspaces.userId],
    references: [users.id],
  }),
  conversations: many(conversations),
  searches: many(searches),
  savedPapers: many(savedPapers),
}));

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    workspace: one(workspaces, {
      fields: [conversations.workspaceId],
      references: [workspaces.id],
    }),
    messages: many(messages),
    searches: many(searches),
  })
);

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const searchesRelations = relations(searches, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [searches.workspaceId],
    references: [workspaces.id],
  }),
  conversation: one(conversations, {
    fields: [searches.conversationId],
    references: [conversations.id],
  }),
}));

export const papersRelations = relations(papers, ({ many }) => ({
  savedPapers: many(savedPapers),
}));

export const savedPapersRelations = relations(savedPapers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [savedPapers.workspaceId],
    references: [workspaces.id],
  }),
  paper: one(papers, {
    fields: [savedPapers.paperId],
    references: [papers.id],
  }),
}));

export const usageRelations = relations(usage, ({ one }) => ({
  user: one(users, {
    fields: [usage.userId],
    references: [users.id],
  }),
}));

// =====================================================================
// Inferred Types
// =====================================================================

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Workspace = typeof workspaces.$inferSelect;
export type NewWorkspace = typeof workspaces.$inferInsert;

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;

export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;

export type Search = typeof searches.$inferSelect;
export type NewSearch = typeof searches.$inferInsert;

export type Paper = typeof papers.$inferSelect;
export type NewPaper = typeof papers.$inferInsert;

export type SavedPaper = typeof savedPapers.$inferSelect;
export type NewSavedPaper = typeof savedPapers.$inferInsert;

export type Usage = typeof usage.$inferSelect;
export type NewUsage = typeof usage.$inferInsert;
