import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface VotingFormProps {
  question: string;
  options: { id: string; text: string }[];
  userName: string;
  onVote: (optionId: string) => void;
  hasVoted: boolean;
}

const optionColors = [
  "border-poll-1 bg-poll-1/5 data-[state=checked]:bg-poll-1/10 data-[state=checked]:border-poll-1",
  "border-poll-2 bg-poll-2/5 data-[state=checked]:bg-poll-2/10 data-[state=checked]:border-poll-2",
  "border-poll-3 bg-poll-3/5 data-[state=checked]:bg-poll-3/10 data-[state=checked]:border-poll-3",
  "border-poll-4 bg-poll-4/5 data-[state=checked]:bg-poll-4/10 data-[state=checked]:border-poll-4",
  "border-poll-5 bg-poll-5/5 data-[state=checked]:bg-poll-5/10 data-[state=checked]:border-poll-5",
];

const indicatorColors = [
  "bg-poll-1",
  "bg-poll-2",
  "bg-poll-3",
  "bg-poll-4",
  "bg-poll-5",
];

const VotingForm = ({ question, options, userName, onVote, hasVoted }: VotingFormProps) => {
  const [selectedOption, setSelectedOption] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOption && !hasVoted) {
      onVote(selectedOption);
    }
  };

  if (hasVoted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg mx-auto text-center"
      >
        <div className="gradient-card rounded-2xl p-8 shadow-xl border border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-poll-3/10 mb-4">
            <Check className="w-8 h-8 text-poll-3" />
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">
            Thank You, {userName}!
          </h2>
          <p className="text-muted-foreground">
            Your vote has been recorded successfully.
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-lg mx-auto"
    >
      <div className="gradient-card rounded-2xl p-8 shadow-xl border border-border">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full gradient-primary mb-4 shadow-glow">
            <Vote className="w-8 h-8 text-primary-foreground" />
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            Hello, <span className="font-medium text-foreground">{userName}</span>
          </p>
          <h2 className="text-2xl font-display font-bold text-foreground">
            {question}
          </h2>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <RadioGroup
            value={selectedOption}
            onValueChange={setSelectedOption}
            className="space-y-3"
          >
            {options.map((option, index) => (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
              >
                <Label
                  htmlFor={option.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                    optionColors[index % optionColors.length]
                  } ${
                    selectedOption === option.id
                      ? "ring-2 ring-offset-2 ring-offset-background"
                      : ""
                  }`}
                  style={{
                    ["--tw-ring-color" as string]: `hsl(var(--poll-${(index % 5) + 1}))`,
                  }}
                >
                  <RadioGroupItem
                    value={option.id}
                    id={option.id}
                    className="sr-only"
                  />
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      selectedOption === option.id
                        ? indicatorColors[index % indicatorColors.length]
                        : "border-muted-foreground/30"
                    }`}
                  >
                    {selectedOption === option.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-2 h-2 rounded-full bg-primary-foreground"
                      />
                    )}
                  </div>
                  <span className="font-medium text-foreground">{option.text}</span>
                </Label>
              </motion.div>
            ))}
          </RadioGroup>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Button
              type="submit"
              disabled={!selectedOption}
              className="w-full h-12 gradient-primary text-primary-foreground font-semibold text-base shadow-glow hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Vote
              <Check className="ml-2 w-4 h-4" />
            </Button>
          </motion.div>
        </form>
      </div>
    </motion.div>
  );
};

export default VotingForm;
