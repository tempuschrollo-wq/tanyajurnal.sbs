# Migration Review ,  `0001_v0_launch_hardening`

**Status:** ✅ **DISETUJUI (dengan catatan)** ,  reviewer: Claude (Principal Engineer).
**Cakupan:** AD-3 (onDelete) + AD-7 (tabel `usage`) + constraint unik AD.

---

## Ringkasan perubahan

| Item | Perubahan | AD | Verdict |
|------|-----------|----|---------|
| `SavedPaper.paperId → Paper` | `ON DELETE RESTRICT` | AD-3 | ✅ benar |
| Anak Workspace (Conversation/Message/Search/SavedPaper→WS) | `CASCADE` (sudah dari schema awal) | AD-3 | ✅ benar |
| `Paper.semanticId` | unique index `papers_semantic_id_idx` | ,  | ✅ benar |
| `SavedPaper (workspace_id, paper_id)` | unique index | ,  | ✅ benar (anti double-save) |
| `usage` | tabel baru, PK `(user_id, period_key)`, FK→users CASCADE | AD-7 | ✅ benar |

## Verifikasi terhadap schema (`lib/db/schema.ts`)

- ✅ `savedPapers.paperId` di schema = `onDelete: "restrict"` → **konsisten** dengan migrasi. (Sebelumnya CASCADE; sudah diselaraskan.)
- ✅ `usage` di schema: PK komposit `(userId, periodKey)` = constraint unik yang menjadi target `ON CONFLICT (user_id, period_key)` pada `consumeDailyQueryQuota`. **Ini wajib** agar upsert atomik bekerja ,  terpenuhi.
- ✅ `semanticId` hanya punya **satu** sumber keunikan (`uniqueIndex`); `.unique()` kolom ganda sudah dihapus dari schema → tidak ada constraint redundan/divergen.
- ✅ Anak Workspace tetap CASCADE; `searches.conversation_id` tetap `SET NULL` (bukan anak langsung Workspace) ,  sesuai AD-3.

## Atomicity check (AD-2) ,  lewat constraint migrasi

PK `(user_id, period_key)` membuat statement berikut aman terhadap race:

```sql
INSERT INTO usage (user_id, period_key, count) VALUES (..., 1)
ON CONFLICT (user_id, period_key)
DO UPDATE SET count = usage.count + 1
WHERE usage.count < <limit>
RETURNING count;
```

Postgres mengunci baris saat resolusi `ON CONFLICT`, jadi dua request bersamaan
diserialkan: yang kedua mengevaluasi `WHERE count < limit` terhadap nilai
ter-update → tidak mungkin dua-duanya lolos slot terakhir. Tanpa PK/unique ini,
upsert tidak punya target konflik → jaminan gugur. **PK = prasyarat, terpenuhi.**

## Catatan (non-blocking)

1. **`usage_user_id_idx` redundan.** Index `(user_id)` ini di-cover oleh prefix
   PK `(user_id, period_key)` untuk lookup by `user_id`. Aman, tapi bisa di-drop
   untuk hemat write-amplification. Tidak memblokir.
2. **`period_key` format.** Aplikasi kini menulis `"daily:YYYY-MM-DD"` (WIB).
   Kolom `text` → tidak ada implikasi DDL. Pastikan tidak ada baris lama format
   tanpa prefix (di staging/prod) ,  untuk DB kosong pra-launch: aman.
3. **Backfill/precheck RESTRICT.** Sebelum apply ke DB berisi data: pastikan
   tidak ada `saved_papers` yatim. Untuk DB pra-launch: tidak relevan.

## Sign-off checklist

- [x] FK `saved_papers_paper_id` = RESTRICT, konsisten schema ↔ migrasi
- [x] `usage` PK komposit `(user_id, period_key)` ada → target ON CONFLICT valid
- [x] Index unik `papers_semantic_id_idx` tidak duplikatif dengan `.unique()` kolom
- [x] `SavedPaper (workspace_id, paper_id)` unik → anti double-save
- [x] Anak Workspace CASCADE; `searches.conversation_id` SET NULL
- [ ] (Opsional) drop index redundan `usage_user_id_idx`

**Rekomendasi merge:** boleh apply. Jalankan via `drizzle-kit push` setelah
`schema.ts` (sudah selaras) atau SQL langsung. Tidak ada blocker.
