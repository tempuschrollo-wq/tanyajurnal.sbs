-- Post-review cleanup (Claude): PK (user_id, period_key) sudah cukup untuk lookup per user.
DROP INDEX IF EXISTS "usage_user_id_idx";
