-- Fix Security Issue 1 & 3: Restrict votes table to admin-only access
-- This prevents public exposure of individual voting records and user tracking

DROP POLICY IF EXISTS "Anyone can view votes" ON public.votes;

CREATE POLICY "Admins can view votes"
  ON public.votes FOR SELECT
  USING (public.is_admin(auth.uid()));

-- Fix Security Issue 2: Ensure profiles table has proper RLS
-- Verify and reinforce that only users can see their own profile or admins can see all

-- First drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Recreate with explicit conditions
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING ((auth.uid() = id) OR public.is_admin(auth.uid()));

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);