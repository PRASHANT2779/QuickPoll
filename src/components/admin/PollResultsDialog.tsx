import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, FileDown, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { PollWithOptions } from "@/hooks/usePolls";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface PollResultsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  poll: PollWithOptions;
}

interface VoteRecord {
  voter_name: string | null;
  option_text: string;
  created_at: string;
}

const barColors = [
  "bg-poll-1",
  "bg-poll-2",
  "bg-poll-3",
  "bg-poll-4",
  "bg-poll-5",
];

const PollResultsDialog = ({
  open,
  onOpenChange,
  poll,
}: PollResultsDialogProps) => {
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [loadingVotes, setLoadingVotes] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();

  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes_count, 0);
  const sortedOptions = [...poll.options].sort(
    (a, b) => b.votes_count - a.votes_count
  );

  useEffect(() => {
    if (open && poll.id) {
      fetchVotes();
    }
  }, [open, poll.id]);

  const fetchVotes = async () => {
    setLoadingVotes(true);
    try {
      const { data, error } = await supabase
        .from("votes")
        .select(`
          voter_name,
          created_at,
          poll_options!inner(option_text)
        `)
        .eq("poll_id", poll.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      const formattedVotes: VoteRecord[] = (data || []).map((vote: any) => ({
        voter_name: vote.voter_name,
        option_text: vote.poll_options.option_text,
        created_at: vote.created_at,
      }));

      setVotes(formattedVotes);
    } catch (err: any) {
      console.error("Error fetching votes:", err);
      toast({
        title: "Error",
        description: "Failed to load vote details.",
        variant: "destructive",
      });
    } finally {
      setLoadingVotes(false);
    }
  };

  const exportToPDF = async () => {
    setExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Title
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("Poll Results Report", pageWidth / 2, 20, { align: "center" });
      
      // Poll Question
      doc.setFontSize(14);
      doc.setFont("helvetica", "normal");
      doc.text(`Question: ${poll.question}`, 14, 35);
      
      // Date
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 42);
      doc.text(`Total Votes: ${totalVotes}`, 14, 48);

      // Votes Table
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Individual Votes", 14, 60);

      const tableData = votes.map((vote, index) => [
        (index + 1).toString(),
        vote.voter_name || "Anonymous",
        vote.option_text,
        new Date(vote.created_at).toLocaleString(),
      ]);

      autoTable(doc, {
        startY: 65,
        head: [["#", "Voter Name", "Vote", "Time"]],
        body: tableData,
        theme: "striped",
        headStyles: {
          fillColor: [99, 102, 241],
          textColor: 255,
          fontStyle: "bold",
        },
        styles: {
          fontSize: 9,
          cellPadding: 3,
        },
        columnStyles: {
          0: { cellWidth: 15 },
          1: { cellWidth: 50 },
          2: { cellWidth: 60 },
          3: { cellWidth: 55 },
        },
      });

      // Get the Y position after the table
      const finalY = (doc as any).lastAutoTable.finalY || 65;

      // Poll Results Summary
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Poll Results Summary", 14, finalY + 15);

      const resultsData = sortedOptions.map((option, index) => {
        const percentage = totalVotes > 0 
          ? ((option.votes_count / totalVotes) * 100).toFixed(1) 
          : "0.0";
        return [
          (index + 1).toString(),
          option.option_text,
          option.votes_count.toString(),
          `${percentage}%`,
        ];
      });

      autoTable(doc, {
        startY: finalY + 20,
        head: [["Rank", "Option", "Votes", "Percentage"]],
        body: resultsData,
        theme: "striped",
        headStyles: {
          fillColor: [34, 197, 94],
          textColor: 255,
          fontStyle: "bold",
        },
        styles: {
          fontSize: 10,
          cellPadding: 4,
        },
        columnStyles: {
          0: { cellWidth: 20 },
          1: { cellWidth: 80 },
          2: { cellWidth: 30 },
          3: { cellWidth: 35 },
        },
      });

      // Save PDF
      const fileName = `poll-results-${poll.question.substring(0, 30).replace(/[^a-zA-Z0-9]/g, "-")}-${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(fileName);

      toast({
        title: "Success",
        description: "PDF exported successfully!",
      });
    } catch (err: any) {
      console.error("Error exporting PDF:", err);
      toast({
        title: "Error",
        description: "Failed to export PDF.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Poll Results
          </DialogTitle>
          <DialogDescription>View voting results for this poll.</DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <h3 className="font-medium text-foreground mb-1">{poll.question}</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Total votes: {totalVotes}
          </p>

          <div className="space-y-4">
            {sortedOptions.map((option, index) => {
              const percentage =
                totalVotes > 0 ? (option.votes_count / totalVotes) * 100 : 0;
              const originalIndex = poll.options.findIndex(
                (o) => o.id === option.id
              );

              return (
                <div key={option.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-foreground">
                      {option.option_text}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {option.votes_count}{" "}
                        {option.votes_count === 1 ? "vote" : "votes"}
                      </span>
                      <span className="font-bold text-foreground min-w-[52px] text-right">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-4 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{
                        delay: 0.1 + index * 0.1,
                        duration: 0.8,
                        ease: "easeOut",
                      }}
                      className={`h-full ${
                        barColors[originalIndex % barColors.length]
                      } rounded-full relative`}
                    >
                      {percentage > 10 && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                      )}
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Export to PDF Button */}
          <div className="mt-6 pt-4 border-t border-border">
            <Button
              onClick={exportToPDF}
              disabled={exporting || loadingVotes}
              className="w-full gap-3 h-12 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-5 h-5" />
                  <span>Export to PDF</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PollResultsDialog;
