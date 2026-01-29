import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { PollWithOptions } from "@/hooks/usePolls";

interface EditPollDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  poll: PollWithOptions;
  onSubmit: (
    pollId: string,
    question: string,
    options: { id?: string; option_text: string }[]
  ) => void;
}

const EditPollDialog = ({
  open,
  onOpenChange,
  poll,
  onSubmit,
}: EditPollDialogProps) => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<{ id?: string; option_text: string }[]>(
    []
  );
  const [errors, setErrors] = useState<{
    question?: string;
    options?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (poll) {
      setQuestion(poll.question);
      setOptions(
        poll.options.map((o) => ({ id: o.id, option_text: o.option_text }))
      );
    }
  }, [poll]);

  const handleAddOption = () => {
    if (options.length < 10) {
      setOptions([...options, { option_text: "" }]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], option_text: value };
    setOptions(newOptions);
  };

  const handleSubmit = async () => {
    setErrors({});

    const trimmedQuestion = question.trim();
    const validOptions = options
      .map((o) => ({ ...o, option_text: o.option_text.trim() }))
      .filter((o) => o.option_text.length > 0);

    if (!trimmedQuestion) {
      setErrors({ question: "Question is required" });
      return;
    }

    if (trimmedQuestion.length > 500) {
      setErrors({ question: "Question must be less than 500 characters" });
      return;
    }

    if (validOptions.length < 2) {
      setErrors({ options: "At least 2 options are required" });
      return;
    }

    const uniqueOptions = new Set(
      validOptions.map((o) => o.option_text.toLowerCase())
    );
    if (uniqueOptions.size !== validOptions.length) {
      setErrors({ options: "All options must be unique" });
      return;
    }

    setIsSubmitting(true);
    await onSubmit(poll.id, trimmedQuestion, validOptions);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Poll</DialogTitle>
          <DialogDescription>Modify the question and options for your poll.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-question">Poll Question</Label>
            <Input
              id="edit-question"
              placeholder="Enter your poll question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              maxLength={500}
            />
            {errors.question && (
              <p className="text-sm text-destructive">{errors.question}</p>
            )}
          </div>

          <div className="space-y-3">
            <Label>Options</Label>
            {options.map((option, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  placeholder={`Option ${index + 1}`}
                  value={option.option_text}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  maxLength={200}
                />
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleRemoveOption(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            {errors.options && (
              <p className="text-sm text-destructive">{errors.options}</p>
            )}
            {options.length < 10 && (
              <Button
                type="button"
                variant="outline"
                onClick={handleAddOption}
                className="w-full gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </Button>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="gradient-primary text-primary-foreground"
          >
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditPollDialog;
