-- Respect the explicit public-ranking privacy preference, without changing rewards.
ALTER TABLE public.vv_profiles ALTER COLUMN show_on_leaderboard SET DEFAULT false;
CREATE OR REPLACE FUNCTION public.vv_monthly_leaderboard(p_month date DEFAULT NULL::date)
 RETURNS TABLE(rank_number bigint, contributor_name text, approved_points bigint, approved_contributions bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  WITH selected_month AS (
    SELECT date_trunc(
      'month',
      COALESCE(p_month, CURRENT_DATE)::timestamp
    ) AS month_start
  ),
  totals AS (
    SELECT
      c.user_id,
      SUM(GREATEST(COALESCE(c.points, 0), 0))::bigint AS points,
      COUNT(*)::bigint AS contributions
    FROM public.vv_contributions c
    CROSS JOIN selected_month m
    WHERE c.status = 'approved'
      AND c.created_at >= m.month_start
      AND c.created_at < m.month_start + INTERVAL '1 month'
      AND EXISTS (
        SELECT 1 FROM public.vv_profiles p
        WHERE p.user_id = c.user_id AND p.show_on_leaderboard IS TRUE
      )
      AND NOT EXISTS (
        SELECT 1
        FROM public.vv_admins a
        WHERE a.user_id = c.user_id
      )
    GROUP BY c.user_id
  )
  SELECT
    ROW_NUMBER() OVER (
      ORDER BY t.points DESC, t.contributions DESC, t.user_id
    ) AS rank_number,
    'Vegan Contributor ' || LEFT(t.user_id::text, 8) AS contributor_name,
    t.points AS approved_points,
    t.contributions AS approved_contributions
  FROM totals t
  WHERE t.points > 0
  ORDER BY rank_number;
$function$;
