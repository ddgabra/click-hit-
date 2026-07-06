"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  loadPreferences,
  savePreferences as persistPreferences,
} from "@/lib/storage/local";
import type { Preferences } from "@/types";

interface PreferencesContextValue extends Preferences {
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setSound: (sound: boolean) => void;
  toggleSound: () => void;
  setMusic: (music: boolean) => void;
  toggleMusic: () => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  toggleReducedMotion: () => void;
  setDeveloperMode: (developerMode: boolean) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>({
    theme: "dark",
    sound: true,
    music: false,
    reducedMotion: false,
    developerMode: false,
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const loaded = loadPreferences();
    setPrefs(loaded);
    document.documentElement.classList.toggle("dark", loaded.theme === "dark");
    setMounted(true);
  }, []);

  const save = useCallback((next: Preferences) => {
    setPrefs(next);
    persistPreferences(next);
    document.documentElement.classList.toggle("dark", next.theme === "dark");
  }, []);

  const setTheme = useCallback(
    (theme: "light" | "dark") => save({ ...prefs, theme }),
    [prefs, save]
  );

  const toggleTheme = useCallback(() => {
    save({ ...prefs, theme: prefs.theme === "dark" ? "light" : "dark" });
  }, [prefs, save]);

  const setSound = useCallback(
    (sound: boolean) => save({ ...prefs, sound }),
    [prefs, save]
  );

  const toggleSound = useCallback(() => {
    save({ ...prefs, sound: !prefs.sound });
  }, [prefs, save]);

  const setMusic = useCallback(
    (music: boolean) => save({ ...prefs, music }),
    [prefs, save]
  );

  const toggleMusic = useCallback(() => {
    save({ ...prefs, music: !prefs.music });
  }, [prefs, save]);

  const setReducedMotion = useCallback(
    (reducedMotion: boolean) => save({ ...prefs, reducedMotion }),
    [prefs, save]
  );

  const toggleReducedMotion = useCallback(() => {
    save({ ...prefs, reducedMotion: !prefs.reducedMotion });
  }, [prefs, save]);

  const setDeveloperMode = useCallback(
    (developerMode: boolean) => save({ ...prefs, developerMode }),
    [prefs, save]
  );

  return (
    <PreferencesContext.Provider
      value={{
        ...prefs,
        setTheme,
        toggleTheme,
        setSound,
        toggleSound,
        setMusic,
        toggleMusic,
        setReducedMotion,
        toggleReducedMotion,
        setDeveloperMode,
      }}
    >
      <div className={mounted ? undefined : "min-h-screen bg-arcanum-bg"}>
        {children}
      </div>
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences must be used within PreferencesProvider");
  return ctx;
}
