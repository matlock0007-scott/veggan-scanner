-- Finding 30: obsolete original review RPC bypassed atomic product+reward approval.
-- No current app or database function calls it; preserve the definition for historical recovery, but remove API access.
REVOKE EXECUTE ON FUNCTION public.vv_review_contribution_original(bigint,boolean) FROM PUBLIC, anon, authenticated, service_role;
-- Live verification: original is inaccessible to all three API roles; v2 and backward-compatible rejection remain available to authenticated admins.
