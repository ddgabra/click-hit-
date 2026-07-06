"use client";

import { useEffect, useState } from "react";
import { nanoid } from "nanoid";

const SESSION_KEY = "arcanum-session-id";
const GAME_KEY = "arcanum-active-game";

export function useSessionId(): string {
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = nanoid();
      localStorage.setItem(SESSION_KEY, id);
    }
    setSessionId(id);
  }, []);

  return sessionId;
}

export function saveActiveGame(gameId: string) {
  localStorage.setItem(GAME_KEY, gameId);
}

export function getActiveGame(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(GAME_KEY);
}

export function clearActiveGame() {
  localStorage.removeItem(GAME_KEY);
}
