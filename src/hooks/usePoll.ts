import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

const VOTE_KEY_PREFIX = "poll_voted_";

export interface PollOption {
  id: string;
  option_text: string;
  votes_count: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  is_active: boolean;
  voting_enabled: boolean;
}

// Generate a unique browser identifier for vote tracking
const getBrowserId = () => {
  let browserId = localStorage.getItem("browser_id");
  if (!browserId) {
    browserId = crypto.randomUUID();
    localStorage.setItem("browser_id", browserId);
  }
  return browserId;
};

export const usePoll = () => {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const browserId = getBrowserId();

  const fetchActivePoll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get the first active poll with voting enabled
      const { data: pollData, error: pollError } = await supabase
        .from("polls")
        .select("*")
        .eq("is_active", true)
        .eq("voting_enabled", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pollError) throw pollError;

      if (!pollData) {
        setPoll(null);
        setLoading(false);
        return;
      }

      // Get options for this poll
      const { data: optionsData, error: optionsError } = await supabase
        .from("poll_options")
        .select("*")
        .eq("poll_id", pollData.id);

      if (optionsError) throw optionsError;

      // Check if user has already voted
      const { data: voteData, error: voteError } = await supabase
        .from("votes")
        .select("id")
        .eq("poll_id", pollData.id)
        .eq("user_identifier", browserId)
        .maybeSingle();

      if (voteError) throw voteError;

      setPoll({
        id: pollData.id,
        question: pollData.question,
        options: optionsData || [],
        is_active: pollData.is_active,
        voting_enabled: pollData.voting_enabled,
      });

      // Check both database and localStorage for vote status
      const localVoteKey = `${VOTE_KEY_PREFIX}${pollData.id}`;
      const hasLocalVote = localStorage.getItem(localVoteKey) === "true";
      setHasVoted(!!voteData || hasLocalVote);
    } catch (err: any) {
      console.error("Error fetching poll:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [browserId]);

  // Subscribe to realtime updates for vote counts
  useEffect(() => {
    fetchActivePoll();
  }, [fetchActivePoll]);

  // Realtime subscription for live vote updates
  useEffect(() => {
    if (!poll?.id) return;

    console.log("Setting up realtime subscription for poll:", poll.id);

    const channel = supabase
      .channel(`poll_options_${poll.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "poll_options",
          filter: `poll_id=eq.${poll.id}`,
        },
        (payload) => {
          console.log("Realtime update received:", payload);
          const updatedOption = payload.new as PollOption;
          setPoll((currentPoll) => {
            if (!currentPoll) return null;
            return {
              ...currentPoll,
              options: currentPoll.options.map((opt) =>
                opt.id === updatedOption.id
                  ? { ...opt, votes_count: updatedOption.votes_count }
                  : opt
              ),
            };
          });
        }
      )
      .subscribe();

    return () => {
      console.log("Cleaning up realtime subscription");
      supabase.removeChannel(channel);
    };
  }, [poll?.id]);

  const submitVote = useCallback(async (optionId: string, voterName?: string) => {
    if (hasVoted || !poll) return false;

    try {
      const { error } = await supabase.from("votes").insert({
        poll_id: poll.id,
        option_id: optionId,
        user_identifier: browserId,
        voter_name: voterName || null,
      });

      if (error) {
        if (error.code === "23505") {
          // Unique constraint violation - user already voted
          setHasVoted(true);
          return false;
        }
        throw error;
      }

      // Store vote status in localStorage as backup
      localStorage.setItem(`${VOTE_KEY_PREFIX}${poll.id}`, "true");
      setHasVoted(true);

      return true;
    } catch (err: any) {
      console.error("Error submitting vote:", err);
      return false;
    }
  }, [hasVoted, poll, browserId]);

  const resetLocalVote = useCallback(() => {
    if (poll) {
      localStorage.removeItem(`${VOTE_KEY_PREFIX}${poll.id}`);
    }
    setHasVoted(false);
    fetchActivePoll();
  }, [poll, fetchActivePoll]);

  const getResults = useCallback(() => {
    if (!poll) return [];
    return poll.options.map((option) => ({
      option: option.option_text,
      optionId: option.id,
      votes: option.votes_count,
    }));
  }, [poll]);

  const getTotalVotes = useCallback(() => {
    if (!poll) return 0;
    return poll.options.reduce((sum, opt) => sum + opt.votes_count, 0);
  }, [poll]);

  return {
    poll,
    question: poll?.question || "",
    options: poll?.options.map((o) => ({ id: o.id, text: o.option_text })) || [],
    hasVoted,
    loading,
    error,
    submitVote,
    resetLocalVote,
    getResults,
    getTotalVotes,
    refetch: fetchActivePoll,
  };
};
