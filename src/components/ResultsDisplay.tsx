import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, Users, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";

interface ResultsDisplayProps {
  question: string;
  results: { option: string; votes: number }[];
  totalVotes: number;
  onBackToHome?: () => void;
}

const barColors = [
  "bg-poll-1",
  "bg-poll-2",
  "bg-poll-3",
  "bg-poll-4",
  "bg-poll-5",
];

const ResultsDisplay = ({ question, results, totalVotes, onBackToHome }: ResultsDisplayProps) => {
  const sortedResults = [...results].sort((a, b) => b.votes - a.votes);
  const [pulsingOptions, setPulsingOptions] = useState<Set<string>>(new Set());
  const [totalPulsing, setTotalPulsing] = useState(false);
  const prevResultsRef = useRef<{ option: string; votes: number }[]>([]);
  const prevTotalRef = useRef(totalVotes);

  // Detect vote changes and trigger pulse animations
  useEffect(() => {
    const prevResults = prevResultsRef.current;
    const newPulsingOptions = new Set<string>();

    results.forEach((result) => {
      const prevResult = prevResults.find((r) => r.option === result.option);
      if (prevResult && result.votes > prevResult.votes) {
        newPulsingOptions.add(result.option);
      }
    });

    if (newPulsingOptions.size > 0) {
      setPulsingOptions(newPulsingOptions);
      setTimeout(() => setPulsingOptions(new Set()), 600);
    }

    // Pulse total votes counter
    if (prevTotalRef.current > 0 && totalVotes > prevTotalRef.current) {
      setTotalPulsing(true);
      setTimeout(() => setTotalPulsing(false), 600);
    }

    prevResultsRef.current = [...results];
    prevTotalRef.current = totalVotes;
  }, [results, totalVotes]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="gradient-card rounded-2xl p-8 shadow-xl border border-border">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full gradient-primary mb-4 shadow-glow">
            <BarChart3 className="w-8 h-8 text-primary-foreground" />
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">
            Poll Results
          </h2>
          <p className="text-lg text-muted-foreground mb-4">{question}</p>
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary rounded-full"
            animate={totalPulsing ? { scale: [1, 1.1, 1], backgroundColor: ["hsl(var(--secondary))", "hsl(var(--primary) / 0.2)", "hsl(var(--secondary))"] } : {}}
            transition={{ duration: 0.4 }}
          >
            <Users className="w-4 h-4 text-primary" />
            <motion.span 
              className="font-medium text-foreground"
              animate={totalPulsing ? { scale: [1, 1.15, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              {totalVotes} {totalVotes === 1 ? "vote" : "votes"} total
            </motion.span>
          </motion.div>
        </motion.div>

        <div className="space-y-4 mb-8">
          {sortedResults.map((result, index) => {
            const percentage = totalVotes > 0 ? (result.votes / totalVotes) * 100 : 0;
            const originalIndex = results.findIndex(r => r.option === result.option);
            
            return (
              <motion.div
                key={result.option}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium text-foreground">{result.option}</span>
                  <div className="flex items-center gap-3">
                    <motion.span 
                      className="text-sm text-muted-foreground"
                      animate={pulsingOptions.has(result.option) ? { 
                        scale: [1, 1.2, 1],
                        color: ["hsl(var(--muted-foreground))", "hsl(var(--primary))", "hsl(var(--muted-foreground))"]
                      } : {}}
                      transition={{ duration: 0.4 }}
                    >
                      {result.votes} {result.votes === 1 ? "vote" : "votes"}
                    </motion.span>
                    <motion.span 
                      className="font-bold text-foreground min-w-[52px] text-right"
                      animate={pulsingOptions.has(result.option) ? { scale: [1, 1.15, 1] } : {}}
                      transition={{ duration: 0.3 }}
                    >
                      {percentage.toFixed(1)}%
                    </motion.span>
                  </div>
                </div>
                <motion.div 
                  className="h-4 bg-secondary rounded-full overflow-hidden"
                  animate={pulsingOptions.has(result.option) ? { 
                    boxShadow: ["0 0 0 0 hsl(var(--primary) / 0)", "0 0 0 4px hsl(var(--primary) / 0.3)", "0 0 0 0 hsl(var(--primary) / 0)"]
                  } : {}}
                  transition={{ duration: 0.5 }}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ delay: 0.4 + index * 0.1, duration: 0.8, ease: "easeOut" }}
                    className={`h-full ${barColors[originalIndex % barColors.length]} rounded-full relative`}
                  >
                    {percentage > 10 && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    )}
                  </motion.div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {onBackToHome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-center"
          >
            <Button
              onClick={onBackToHome}
              variant="outline"
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ResultsDisplay;
