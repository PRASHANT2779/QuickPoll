import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface DashboardStats {
  total_polls: number;
  total_votes: number;
  active_polls: number;
  last_vote_activity: string | null;
}

export const useDashboardStats = () => {
  const [stats, setStats] = useState<DashboardStats>({
    total_polls: 0,
    total_votes: 0,
    active_polls: 0,
    last_vote_activity: null,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch polls count
      const { count: pollsCount, error: pollsError } = await supabase
        .from("polls")
        .select("*", { count: "exact", head: true });

      if (pollsError) throw pollsError;

      // Fetch active polls count
      const { count: activeCount, error: activeError } = await supabase
        .from("polls")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true);

      if (activeError) throw activeError;

      // Fetch total votes count
      const { count: votesCount, error: votesError } = await supabase
        .from("votes")
        .select("*", { count: "exact", head: true });

      if (votesError) throw votesError;

      // Fetch last vote activity
      const { data: lastVote, error: lastVoteError } = await supabase
        .from("votes")
        .select("created_at")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (lastVoteError) throw lastVoteError;

      setStats({
        total_polls: pollsCount || 0,
        total_votes: votesCount || 0,
        active_polls: activeCount || 0,
        last_vote_activity: lastVote?.created_at || null,
      });
    } catch (err) {
      console.error("Error fetching dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    refetch: fetchStats,
  };
};
