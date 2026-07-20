"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import { GameRuntimeState, exportSuggestedCharacter } from "@/lib/game/client";
import { CATEGORY_LABELS } from "@/data";

interface DefeatScreenProps {
  state: GameRuntimeState;
  onConcede: (name: string) => void;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function DefeatScreen({
  state,
  onConcede,
  onPlayAgain,
  onHome,
}: DefeatScreenProps) {
  const [name, setName] = useState(state.revealedCharacterName ?? "");
  const [submitted, setSubmitted] = useState(!!state.revealedCharacterName);

  function handleSubmit() {
    if (name.trim().length < 2) return;
    onConcede(name.trim());
    setSubmitted(true);
  }

  function handleExport() {
    const data = exportSuggestedCharacter(
      name.trim(),
      CATEGORY_LABELS[state.categoryId] ?? state.categoryId,
      state.answers,
      state.questions
    );
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arcanum-suggestion-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!submitted) {
    return (
      <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4">
        <LumenMascot size="lg" mood="thinking" className="mb-6" />
        <h1 className="font-display text-3xl font-bold mb-3">Lumen is stumped</h1>
        <p className="text-arcanum-muted text-center max-w-md mb-8">
          The oracle could not identify your character this time. Who were you
          thinking of?
        </p>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Character name"
          className="w-full max-w-sm p-3 rounded-xl bg-arcanum-surface border border-arcanum-border focus:border-arcanum-accent outline-none mb-4"
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />

        <Button
          size="lg"
          className="w-full max-w-sm mb-3"
          disabled={name.trim().length < 2}
          onClick={handleSubmit}
        >
          Submit
        </Button>
        <Button variant="ghost" onClick={onPlayAgain}>
          Skip and play again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4 text-center">
      <LumenMascot size="md" mood="idle" className="mb-6" />
      <h2 className="font-display text-2xl font-bold mb-3">
        Thanks for playing
      </h2>
      <p className="text-arcanum-muted max-w-md mb-4">
        You were thinking of <strong className="text-arcanum-text">{name}</strong>.
        This name is saved only on your device in recent game history.
      </p>
      <p className="text-sm text-arcanum-muted max-w-md mb-8">
        Arcanum&apos;s character knowledge comes from bundled project data. To add
        new characters permanently, edit the data files in the project source.
      </p>

      <div className="flex flex-col gap-2 w-full max-w-sm">
        <Button size="lg" onClick={onPlayAgain}>
          Play Again
        </Button>
        <Button variant="secondary" onClick={handleExport}>
          Export Suggestion File
        </Button>
        <Button variant="ghost" onClick={onHome}>
          Return Home
        </Button>
      </div>
    </div>
  );
}
