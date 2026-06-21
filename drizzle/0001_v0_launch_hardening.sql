-- V0 Launch Hardening (AD-3, AD-7)
-- Review: docs/MIGRATION-REVIEW-0001.md ,  jangan merge sebelum review Claude.

-- ---------------------------------------------------------------------------
-- AD-3: SavedPaper.paperId → Paper RESTRICT (ganti dari CASCADE bila ada)
-- ---------------------------------------------------------------------------
ALTER TABLE "saved_papers" DROP CONSTRAINT IF EXISTS "saved_papers_paper_id_papers_id_fk";

ALTER TABLE "saved_papers"
  ADD CONSTRAINT "saved_papers_paper_id_papers_id_fk"
  FOREIGN KEY ("paper_id") REFERENCES "papers"("id")
  ON DELETE RESTRICT ON UPDATE NO ACTION;

-- ---------------------------------------------------------------------------
-- Paper.semanticId unique index (idempotent ,  mungkin sudah ada dari push awal)
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS "papers_semantic_id_idx" ON "papers" ("semantic_id");

-- ---------------------------------------------------------------------------
-- SavedPaper (workspaceId, paperId) unique ,  anti double-save
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS "saved_papers_workspace_paper_idx"
  ON "saved_papers" ("workspace_id", "paper_id");

-- ---------------------------------------------------------------------------
-- AD-7: usage ,  kuota query AI harian per user
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "usage" (
  "user_id" uuid NOT NULL,
  "period_key" text NOT NULL,
  "count" integer DEFAULT 0 NOT NULL,
  CONSTRAINT "usage_user_id_period_key_pk" PRIMARY KEY ("user_id", "period_key"),
  CONSTRAINT "usage_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS "usage_user_id_idx" ON "usage" ("user_id");
