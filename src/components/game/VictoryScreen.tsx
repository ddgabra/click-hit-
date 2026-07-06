"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { loadStats } from "@/lib/storage/local";
import { formatDuration, shareText } from "@/lib/utils";

interface VictoryScreenProps {
  characterName: string;
  questionsAsked: number;
  durationMs: number;
  candidatesRemaining: number;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function VictoryScreen({
  characterName,
  questionsAsked,
  durationMs,
  candidatesRemaining,
  onPlayAgain,
  onHome,
}: VictoryScreenProps) {
  const [shared, setShared] = useState(false);
  const stats = loadStats();
  const isPersonalBest =
    stats.bestQuestionCount !== null && questionsAsked <= stats.bestQuestionCount;

  async function handleShare() {
    const text = shareText(questionsAsked);
    if (navigator.share) {
      await navigator.share({ text });
    } else {
      await navigator.clipboard.writeText(text);
      setShared(true);
    }
  }

  return (
    <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4">
      <LumenMascot size="lg" mood="happy" className="mb-6" />
      <h1 className="font-display text-3xl font-bold text-gradient mb-2">
        Oracle Prevails!
      </h1>
      <p className="text-arcanum-muted mb-8">
        It was <strong className="text-arcanum-text">{characterName}</strong>
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8 w-full max-w-lg">
        <Stat label="Questions" value={String(questionsAsked)} />
        <Stat label="Time" value={formatDuration(durationMs)} />
        <Stat label="Remaining" value={String(candidatesRemaining)} />
        <Stat
          label="Personal best"
          value={isPersonalBest ? "New!" : stats.bestQuestionCount?.toString() ?? "—"}
        />
      </div>

      <div className="flex flex-col gap-2 w-full max-w-sm">
        <Button size="lg" onClick={onPlayAgain}>
          Play Again
        </Button>
        <Button variant="secondary" onClick={handleShare}>
          {shared ? "Copied!" : "Share Result"}
        </Button>
        <Button variant="ghost" onClick={onHome}>
          Return Home
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-3 bg-arcanum-surface rounded-xl border border-arcanum-border">
      <div className="text-xl font-bold text-arcanum-accent">{value}</div>
      <div className="text-xs text-arcanum-muted">{label}</div>
    </div>
  );
}
