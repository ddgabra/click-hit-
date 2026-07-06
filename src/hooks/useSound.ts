"use client";

import { useRef, useCallback } from "react";
import { usePreferences } from "@/components/providers/PreferencesProvider";

export function useSound() {
  const { sound } = usePreferences();
  const audioContext = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (frequency: number, duration: number, type: OscillatorType = "sine") => {
      if (!sound || typeof window === "undefined") return;
      try {
        if (!audioContext.current) {
          audioContext.current = new AudioContext();
        }
        const ctx = audioContext.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        /* audio not available */
      }
    },
    [sound]
  );

  return {
    playSelect: () => playTone(440, 0.1),
    playQuestion: () => playTone(330, 0.15),
    playThinking: () => playTone(220, 0.3, "triangle"),
    playGuess: () => {
      playTone(523, 0.15);
      setTimeout(() => playTone(659, 0.2), 150);
    },
    playCorrect: () => {
      playTone(523, 0.12);
      setTimeout(() => playTone(659, 0.12), 100);
      setTimeout(() => playTone(784, 0.2), 200);
    },
    playIncorrect: () => playTone(200, 0.3, "sawtooth"),
    playAchievement: () => {
      playTone(440, 0.1);
      setTimeout(() => playTone(554, 0.1), 80);
      setTimeout(() => playTone(659, 0.1), 160);
      setTimeout(() => playTone(880, 0.25), 240);
    },
  };
}
