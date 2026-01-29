-- Fix: Recreate admin_dashboard_stats view with security_invoker to inherit RLS from base tables
-- Drop and recreate the view with security_invoker=on
DROP VIEW IF EXISTS public.admin_dashboard_stats;

CREATE VIEW public.admin_dashboard_stats
WITH (security_invoker=on) AS
SELECT 
  (SELECT COUNT(*) FROM public.polls) as total_polls,
  (SELECT COUNT(*) FROM public.votes) as total_votes,
  (SELECT COUNT(*) FROM public.polls WHERE is_active = true) as active_polls,
  (SELECT MAX(created_at) FROM public.votes) as last_vote_activity;