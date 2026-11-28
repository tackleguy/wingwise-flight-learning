import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Save a question to the pilot's "Saved questions" review set (Practice Test Center). */
export function SaveQuestionButton({ id, compact }: { id: string; compact?: boolean }) {
  const saved = useStore((s) => !!s.savedQuestions[id]);
  return (
    <Button
      type="button"
      variant={saved ? "secondary" : "ghost"}
      size={compact ? "sm" : "default"}
      onClick={() => actions.toggleSavedQuestion(id)}
      aria-pressed={saved}
      title={saved ? "Remove from saved questions" : "Save this question for later review"}
      className={cn(saved && "text-primary", compact && "h-7 px-2 text-xs")}
    >
      <Bookmark className={cn(saved && "fill-current")} />
      <span className={compact ? "" : "hidden sm:inline"}>{saved ? "Saved" : "Save"}</span>
    </Button>
  );
}
