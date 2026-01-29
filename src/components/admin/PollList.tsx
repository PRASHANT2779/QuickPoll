import { motion } from "framer-motion";
import {
  Edit,
  Trash2,
  BarChart3,
  RotateCcw,
  Power,
  PowerOff,
  Vote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { PollWithOptions } from "@/hooks/usePolls";

interface PollListProps {
  polls: PollWithOptions[];
  loading: boolean;
  onEdit: (poll: PollWithOptions) => void;
  onDelete: (pollId: string) => void;
  onToggleVoting: (pollId: string, enabled: boolean) => void;
  onToggleActive: (pollId: string, active: boolean) => void;
  onResetVotes: (pollId: string) => void;
  onViewResults: (poll: PollWithOptions) => void;
}

const PollList = ({
  polls,
  loading,
  onEdit,
  onDelete,
  onToggleVoting,
  onToggleActive,
  onResetVotes,
  onViewResults,
}: PollListProps) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-6 w-3/4 mb-4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (polls.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Vote className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No polls yet
          </h3>
          <p className="text-muted-foreground">
            Create your first poll to get started
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {polls.map((poll, index) => {
        const totalVotes = poll.options.reduce(
          (sum, opt) => sum + opt.votes_count,
          0
        );

        return (
          <motion.div
            key={poll.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border-border hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground text-lg mb-2">
                      {poll.question}
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge
                        variant={poll.is_active ? "default" : "secondary"}
                        className={
                          poll.is_active
                            ? "bg-poll-3/10 text-poll-3 border-poll-3/20"
                            : ""
                        }
                      >
                        {poll.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <Badge
                        variant={poll.voting_enabled ? "default" : "secondary"}
                        className={
                          poll.voting_enabled
                            ? "bg-poll-1/10 text-poll-1 border-poll-1/20"
                            : ""
                        }
                      >
                        {poll.voting_enabled
                          ? "Voting Open"
                          : "Voting Closed"}
                      </Badge>
                      <Badge variant="outline">
                        {poll.options.length} options
                      </Badge>
                      <Badge variant="outline">{totalVotes} votes</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Options:{" "}
                      {poll.options.map((o) => o.option_text).join(", ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewResults(poll)}
                      className="gap-2"
                    >
                      <BarChart3 className="w-4 h-4" />
                      Results
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(poll)}
                      className="gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        onToggleVoting(poll.id, !poll.voting_enabled)
                      }
                      className="gap-2"
                    >
                      {poll.voting_enabled ? (
                        <>
                          <PowerOff className="w-4 h-4" />
                          Close Voting
                        </>
                      ) : (
                        <>
                          <Power className="w-4 h-4" />
                          Open Voting
                        </>
                      )}
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                          <RotateCcw className="w-4 h-4" />
                          Reset
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Reset Votes</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will delete all votes for this poll and reset
                            counts to zero. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onResetVotes(poll.id)}
                          >
                            Reset Votes
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Poll</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete this poll and all
                            associated votes. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => onDelete(poll.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
};

export default PollList;
