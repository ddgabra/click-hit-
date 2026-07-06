"use client";

import { Button } from "@/components/ui/Button";

interface GuessScreenProps {
  name: string;
  description: string;
  category: string;
  confidence: number;
  confidenceLabel: string;
  onAccept: () => void;
  onReject: () => void;
  reducedMotion: boolean;
}

export function GuessScreen({
  name,
  description,
  category,
  confidenceLabel,
  onAccept,
  onReject,
  reducedMotion,
}: GuessScreenProps) {
  return (
    <div
      className={`text-center flex-1 flex flex-col ${!reducedMotion ? "animate-in zoom-in-95 duration-500" : ""}`}
    >
      <p className="text-arcanum-muted text-sm mb-2">I believe you are thinking of…</p>
      <h2 className="font-display text-3xl md:text-4xl font-bold text-gradient mb-2">
        {name}
      </h2>
      <p className="text-sm text-arcanum-accent mb-4">{confidenceLabel}</p>
      <p className="text-arcanum-muted text-sm mb-4 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      <p className="text-xs text-arcanum-muted mb-8">Category: {category}</p>

      <div className="grid gap-2 mt-auto max-w-md mx-auto w-full">
        <Button size="lg" onClick={onAccept}>
          Yes, that&apos;s correct!
        </Button>
        <Button variant="secondary" onClick={onReject}>
          No, that&apos;s wrong
        </Button>
      </div>
    </div>
  );
}
