"use client";

import { useCallback, useEffect, useState } from "react";
import {
  acceptGuess,
  backtrack,
  createNewGame,
  enterDefeat,
  fromSavedGame,
  GameRuntimeState,
  rejectGuess,
  startQuestioning,
  submitAnswer,
  toSavedGame,
} from "@/lib/game/client";
import {
  clearSavedGame,
  loadGame,
  saveGame,
  saveLastCategory,
} from "@/lib/storage/local";
import { CategoryId } from "@/types";

export function useGame() {
  const [state, setState] = useState<GameRuntimeState | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadGame();
    if (saved) {
      const restored = fromSavedGame(saved);
      if (restored) setState(restored);
    }
    setHydrated(true);
  }, []);

  const persist = useCallback((next: GameRuntimeState) => {
    setState(next);
    if (["won", "lost", "defeat"].includes(next.phase)) {
      clearSavedGame();
    } else {
      saveGame(toSavedGame(next));
    }
  }, []);

  const newGame = useCallback(
    (categoryId: CategoryId) => {
      saveLastCategory(categoryId);
      const game = createNewGame(categoryId);
      persist(game);
      return game;
    },
    [persist]
  );

  const beginQuestioning = useCallback(() => {
    if (!state) return;
    const next = startQuestioning(state);
    persist(next);
  }, [state, persist]);

  const answer = useCallback(
    (value: boolean) => {
      if (!state) return;
      persist(submitAnswer(state, value));
    },
    [state, persist]
  );

  const undo = useCallback(() => {
    if (!state) return;
    persist(backtrack(state));
  }, [state, persist]);

  const confirmGuess = useCallback(() => {
    if (!state) return;
    persist(acceptGuess(state));
  }, [state, persist]);

  const denyGuess = useCallback(() => {
    if (!state) return;
    persist(rejectGuess(state));
  }, [state, persist]);

  const concede = useCallback(
    (name: string) => {
      if (!state) return;
      persist(enterDefeat(state, name));
    },
    [state, persist]
  );

  const abandon = useCallback(() => {
    setState(null);
    clearSavedGame();
  }, []);

  const resume = useCallback(() => {
    const saved = loadGame();
    if (!saved) return null;
    const restored = fromSavedGame(saved);
    if (restored) {
      setState(restored);
      return restored;
    }
    return null;
  }, []);

  return {
    state,
    hydrated,
    newGame,
    beginQuestioning,
    answer,
    undo,
    confirmGuess,
    denyGuess,
    concede,
    abandon,
    resume,
    setState: persist,
  };
}
