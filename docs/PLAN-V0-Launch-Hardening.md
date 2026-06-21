# PLAN V0 ,  Launch Hardening (R2)

## Status R2

| # | Item | Status |
|---|------|--------|
| 1 | Guard versi Claude (1-arg conversation/savedPaper) | ✅ `lib/auth/guards.ts` |
| 2 | Migrasi 0001 + 0002 (drop `usage_user_id_idx`) | ✅ SQL siap ,  jalankan ke staging |
| 3 | Grounding-lite (AD-7 amendemen) | ✅ `lib/services/grounding.service.ts` |
| 4 | `toUserMessage()` di chat + search panel | ✅ |

## AD-7 Grounding-lite

- JIT Semantic Scholar search per pertanyaan user (top 5 abstrak)
- Abstrak di-delimit `<<<SOURCE>>>` / `<<<END SOURCE>>>` + sanitasi anti-injection
- Fallback eksplisit: `no_search_results` / `no_abstracts`
- **Tidak** mengubah schema `Message`

## Smoke test staging

1. Search → tidak ada duplikat `semanticId` di `papers`
2. Pesan AI ke-16/hari (WIB) → ditolak + pesan kuota Indonesia
3. Hapus conversation → `window.confirm` muncul dulu

```bash
psql "$DATABASE_URL" -f drizzle/0001_v0_launch_hardening.sql
psql "$DATABASE_URL" -f drizzle/0002_drop_usage_user_id_idx.sql
```
