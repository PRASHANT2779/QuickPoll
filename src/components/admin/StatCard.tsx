import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  loading?: boolean;
  variant?: "default" | "success";
  isText?: boolean;
}

const StatCard = ({
  title,
  value,
  icon: Icon,
  loading,
  variant = "default",
  isText = false,
}: StatCardProps) => {
  return (
    <Card className="border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`text-2xl font-bold ${
                  variant === "success" ? "text-poll-3" : "text-foreground"
                } ${isText ? "text-lg" : ""}`}
              >
                {value}
              </motion.p>
            )}
          </div>
          <div
            className={`p-3 rounded-xl ${
              variant === "success"
                ? "bg-poll-3/10 text-poll-3"
                : "bg-primary/10 text-primary"
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
