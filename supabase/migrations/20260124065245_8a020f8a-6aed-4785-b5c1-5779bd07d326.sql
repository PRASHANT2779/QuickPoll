-- Add voter_name column to votes table to store the name entered by voters
ALTER TABLE public.votes ADD COLUMN voter_name text;