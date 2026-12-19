-- Finding 31: contribution foreign-key lookups lacked covering indexes.
-- Supports account history ordered by latest contribution and reviewer referential checks.
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
CREATE INDEX IF NOT EXISTS vv_contributions_user_created_idx ON public.vv_contributions (user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS vv_contributions_reviewer_idx ON public.vv_contributions (reviewed_by);
-- Live readback confirmed both indexes; the unindexed_foreign_keys advisor warning cleared.
