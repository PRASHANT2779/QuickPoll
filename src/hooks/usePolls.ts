import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Poll {
  id: string;
  question: string;
  is_active: boolean;
  voting_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface PollOption {
  id: string;
  poll_id: string;
  option_text: string;
  votes_count: number;
  created_at: string;
}

export interface PollWithOptions extends Poll {
  options: PollOption[];
}

export const usePolls = () => {
  const [polls, setPolls] = useState<PollWithOptions[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPolls = useCallback(async () => {
    try {
      setLoading(true);
      const { data: pollsData, error: pollsError } = await supabase
        .from("polls")
        .select("*")
        .order("created_at", { ascending: false });

      if (pollsError) throw pollsError;

      const { data: optionsData, error: optionsError } = await supabase
        .from("poll_options")
        .select("*");

      if (optionsError) throw optionsError;

      const pollsWithOptions = (pollsData || []).map((poll) => ({
        ...poll,
        options: (optionsData || []).filter((opt) => opt.poll_id === poll.id),
      }));

      setPolls(pollsWithOptions);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPolls();

    // Subscribe to realtime updates for poll_options
    const channel = supabase
      .channel("admin_poll_options")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "poll_options",
        },
        (payload) => {
          console.log("Admin: Realtime poll_options update:", payload);
          if (payload.eventType === "UPDATE") {
            const updated = payload.new as PollOption;
            setPolls((current) =>
              current.map((poll) => ({
                ...poll,
                options: poll.options.map((opt) =>
                  opt.id === updated.id
                    ? { ...opt, votes_count: updated.votes_count }
                    : opt
                ),
              }))
            );
          } else {
            // For INSERT/DELETE, refetch all
            fetchPolls();
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "votes",
        },
        () => {
          console.log("Admin: Realtime votes update");
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchPolls]);

  const createPoll = async (question: string, options: string[]) => {
    try {
      const { data: pollData, error: pollError } = await supabase
        .from("polls")
        .insert({ question })
        .select()
        .single();

      if (pollError) throw pollError;

      const optionInserts = options.map((option_text) => ({
        poll_id: pollData.id,
        option_text,
      }));

      const { error: optionsError } = await supabase
        .from("poll_options")
        .insert(optionInserts);

      if (optionsError) throw optionsError;

      await fetchPolls();
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const updatePoll = async (
    pollId: string,
    question: string,
    options: { id?: string; option_text: string }[]
  ) => {
    try {
      const { error: pollError } = await supabase
        .from("polls")
        .update({ question })
        .eq("id", pollId);

      if (pollError) throw pollError;

      // Delete existing options and insert new ones
      const { error: deleteError } = await supabase
        .from("poll_options")
        .delete()
        .eq("poll_id", pollId);

      if (deleteError) throw deleteError;

      const optionInserts = options.map((opt) => ({
        poll_id: pollId,
        option_text: opt.option_text,
      }));

      const { error: insertError } = await supabase
        .from("poll_options")
        .insert(optionInserts);

      if (insertError) throw insertError;

      await fetchPolls();
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const deletePoll = async (pollId: string) => {
    try {
      const { error } = await supabase.from("polls").delete().eq("id", pollId);
      if (error) throw error;
      await fetchPolls();
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const toggleVoting = async (pollId: string, enabled: boolean) => {
    try {
      const { error } = await supabase
        .from("polls")
        .update({ voting_enabled: enabled })
        .eq("id", pollId);
      if (error) throw error;
      await fetchPolls();
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const toggleActive = async (pollId: string, active: boolean) => {
    try {
      const { error } = await supabase
        .from("polls")
        .update({ is_active: active })
        .eq("id", pollId);
      if (error) throw error;
      await fetchPolls();
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const resetVotes = async (pollId: string) => {
    try {
      // Delete all votes for this poll
      const { error: deleteError } = await supabase
        .from("votes")
        .delete()
        .eq("poll_id", pollId);
      
      if (deleteError) throw deleteError;

      // Reset vote counts to 0 for all options
      const { error: updateError } = await supabase
        .from("poll_options")
        .update({ votes_count: 0 })
        .eq("poll_id", pollId);

      if (updateError) throw updateError;

      await fetchPolls();
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  return {
    polls,
    loading,
    error,
    fetchPolls,
    createPoll,
    updatePoll,
    deletePoll,
    toggleVoting,
    toggleActive,
    resetVotes,
  };
};
