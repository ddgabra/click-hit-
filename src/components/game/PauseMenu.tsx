"use client";

import { Button } from "@/components/ui/Button";
import { LumenMascot } from "@/components/brand/LumenMascot";
import {
  ThemeToggle,
  SoundToggle,
  MusicToggle,
  MotionToggle,
} from "@/components/ui/Toggles";

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseMenu({ onResume, onRestart, onQuit }: PauseMenuProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pause menu"
    >
      <div className="bg-arcanum-surface rounded-2xl p-6 w-full max-w-sm border border-arcanum-border">
        <h2 className="font-display text-xl font-bold mb-6 text-center">Paused</h2>
        <div className="grid gap-2 mb-6">
          <Button onClick={onResume}>Resume</Button>
          <Button variant="secondary" onClick={onRestart}>
            Restart
          </Button>
          <Button variant="ghost" onClick={onQuit}>
            Return to Home
          </Button>
        </div>
        <div className="flex justify-center gap-2 pt-4 border-t border-arcanum-border">
          <SoundToggle />
          <MusicToggle />
          <ThemeToggle />
          <MotionToggle />
        </div>
      </div>
    </div>
  );
}
