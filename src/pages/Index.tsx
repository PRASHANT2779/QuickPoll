import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Vote, Shield, AlertCircle, Home, CheckCircle } from "lucide-react";
import UserForm from "@/components/UserForm";
import VotingForm from "@/components/VotingForm";
import ResultsDisplay from "@/components/ResultsDisplay";
import { usePoll } from "@/hooks/usePoll";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

type Step = "user" | "vote" | "results";

const Index = () => {
  const [step, setStep] = useState<Step>("user");
  const [userName, setUserName] = useState("");
  const [activeTab, setActiveTab] = useState<"vote" | "results">("vote");

  const {
    poll,
    question,
    options,
    hasVoted,
    loading,
    error,
    submitVote,
    resetLocalVote,
    getResults,
    getTotalVotes,
  } = usePoll();

  const handleUserSubmit = (name: string, city: string) => {
    setUserName(name);
    setStep(hasVoted ? "results" : "vote");
    setActiveTab(hasVoted ? "results" : "vote");
  };

  const handleVote = async (optionId: string) => {
    await submitVote(optionId, userName);
    setTimeout(() => {
      setStep("results");
      setActiveTab("results");
    }, 1500);
  };

  const handleBackToHome = () => {
    setStep("user");
    setUserName("");
    setActiveTab("vote");
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as "vote" | "results");
    setStep(value as Step);
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">Error loading poll</h2>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
        <div className="text-center">
          <Vote className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">No active polls</h2>
          <p className="text-muted-foreground mb-6">Check back later for new polls!</p>
          <Link to="/admin/login">
            <Button variant="outline" className="gap-2">
              <Shield className="w-4 h-4" />
              Admin Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero">
      {/* Header */}
      <header className="py-6 px-4">
        <div className="container max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl gradient-primary shadow-glow">
                <Vote className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-display font-bold text-gradient">
                Smart Voting
              </h1>
            </div>
            <Link to="/admin/login">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
                <Shield className="w-4 h-4" />
                Admin
              </Button>
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-4xl mx-auto px-4 py-8">
        {/* Navigation Tabs - Only show after user form */}
        {step !== "user" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center mb-8"
          >
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <TabsList className="bg-card shadow-md">
                <TabsTrigger
                  value="vote"
                  className="data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground"
                  disabled={hasVoted}
                >
                  Vote
                </TabsTrigger>
                <TabsTrigger
                  value="results"
                  className="data-[state=active]:gradient-primary data-[state=active]:text-primary-foreground"
                >
                  Results
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </motion.div>
        )}

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {step === "user" && (
            <motion.div
              key="user"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
            >
              <UserForm onSubmit={handleUserSubmit} />
            </motion.div>
          )}

          {step === "vote" && !hasVoted && (
            <motion.div
              key="vote"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
            >
              <VotingForm
                question={question}
                options={options}
                userName={userName}
                onVote={handleVote}
                hasVoted={hasVoted}
              />
            </motion.div>
          )}

          {step === "vote" && hasVoted && (
            <motion.div
              key="already-voted"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className="flex justify-center"
            >
              <div className="card-gradient p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-foreground mb-2">
                  You've Already Voted!
                </h2>
                <p className="text-muted-foreground mb-6">
                  Thank you for participating, {userName}. Each user can only vote once.
                </p>
                <Button
                  onClick={() => {
                    setStep("results");
                    setActiveTab("results");
                  }}
                  className="gradient-primary text-primary-foreground"
                >
                  View Results
                </Button>
              </div>
            </motion.div>
          )}

          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
            >
              <ResultsDisplay
                question={question}
                results={getResults()}
                totalVotes={getTotalVotes()}
                onBackToHome={handleBackToHome}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-6 px-4 mt-auto">
        <div className="container max-w-4xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            One vote per user • Results update in real-time
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
