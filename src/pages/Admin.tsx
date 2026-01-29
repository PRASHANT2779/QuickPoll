import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Plus,
  LogOut,
  BarChart3,
  Vote,
  Activity,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { usePolls } from "@/hooks/usePolls";
import { useToast } from "@/hooks/use-toast";
import PollList from "@/components/admin/PollList";
import CreatePollDialog from "@/components/admin/CreatePollDialog";
import EditPollDialog from "@/components/admin/EditPollDialog";
import PollResultsDialog from "@/components/admin/PollResultsDialog";
import StatCard from "@/components/admin/StatCard";
import { format } from "date-fns";

const Admin = () => {
  const { user, isAdmin, loading, signOut } = useAuth();
  const { stats, loading: statsLoading, refetch: refetchStats } = useDashboardStats();
  const {
    polls,
    loading: pollsLoading,
    createPoll,
    updatePoll,
    deletePoll,
    toggleVoting,
    toggleActive,
    resetVotes,
    fetchPolls,
  } = usePolls();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingPoll, setEditingPoll] = useState<typeof polls[0] | null>(null);
  const [viewingResults, setViewingResults] = useState<typeof polls[0] | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/admin/login");
    } else if (!loading && user && !isAdmin) {
      toast({
        title: "Access Denied",
        description: "You don't have admin privileges.",
        variant: "destructive",
      });
      navigate("/");
    }
  }, [user, isAdmin, loading, navigate, toast]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const handleCreatePoll = async (question: string, options: string[]) => {
    const { error } = await createPoll(question, options);
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Poll created successfully!",
      });
      setCreateDialogOpen(false);
      refetchStats();
    }
  };

  const handleUpdatePoll = async (
    pollId: string,
    question: string,
    options: { id?: string; option_text: string }[]
  ) => {
    const { error } = await updatePoll(pollId, question, options);
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Poll updated successfully!",
      });
      setEditingPoll(null);
    }
  };

  const handleDeletePoll = async (pollId: string) => {
    const { error } = await deletePoll(pollId);
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Poll deleted successfully!",
      });
      refetchStats();
    }
  };

  const handleToggleVoting = async (pollId: string, enabled: boolean) => {
    const { error } = await toggleVoting(pollId, enabled);
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Voting ${enabled ? "enabled" : "disabled"}!`,
      });
    }
  };

  const handleToggleActive = async (pollId: string, active: boolean) => {
    const { error } = await toggleActive(pollId, active);
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: `Poll ${active ? "activated" : "deactivated"}!`,
      });
      refetchStats();
    }
  };

  const handleResetVotes = async (pollId: string) => {
    const { error } = await resetVotes(pollId);
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Votes have been reset!",
      });
      refetchStats();
    }
  };

  if (loading || (!user && !loading)) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl gradient-primary shadow-glow">
              <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-display font-bold text-foreground">
              Admin Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user?.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="text-muted-foreground"
            >
              View Site
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <StatCard
            title="Total Polls"
            value={stats.total_polls}
            icon={Vote}
            loading={statsLoading}
          />
          <StatCard
            title="Total Votes"
            value={stats.total_votes}
            icon={BarChart3}
            loading={statsLoading}
          />
          <StatCard
            title="Active Polls"
            value={stats.active_polls}
            icon={Activity}
            loading={statsLoading}
            variant="success"
          />
          <StatCard
            title="Last Activity"
            value={
              stats.last_vote_activity
                ? format(new Date(stats.last_vote_activity), "MMM d, h:mm a")
                : "No votes yet"
            }
            icon={Clock}
            loading={statsLoading}
            isText
          />
        </motion.div>

        {/* Polls Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold text-foreground">
              Manage Polls
            </h2>
            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="gradient-primary text-primary-foreground gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Poll
            </Button>
          </div>

          <PollList
            polls={polls}
            loading={pollsLoading}
            onEdit={setEditingPoll}
            onDelete={handleDeletePoll}
            onToggleVoting={handleToggleVoting}
            onToggleActive={handleToggleActive}
            onResetVotes={handleResetVotes}
            onViewResults={setViewingResults}
          />
        </motion.div>
      </main>

      {/* Dialogs */}
      <CreatePollDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSubmit={handleCreatePoll}
      />

      {editingPoll && (
        <EditPollDialog
          open={!!editingPoll}
          onOpenChange={(open) => !open && setEditingPoll(null)}
          poll={editingPoll}
          onSubmit={handleUpdatePoll}
        />
      )}

      {viewingResults && (
        <PollResultsDialog
          open={!!viewingResults}
          onOpenChange={(open) => !open && setViewingResults(null)}
          poll={viewingResults}
        />
      )}
    </div>
  );
};

export default Admin;
