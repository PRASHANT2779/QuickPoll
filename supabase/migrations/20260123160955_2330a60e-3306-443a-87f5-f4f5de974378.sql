-- Enable realtime for poll_options table to get live vote count updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.poll_options;

-- Enable realtime for votes table
ALTER PUBLICATION supabase_realtime ADD TABLE public.votes;