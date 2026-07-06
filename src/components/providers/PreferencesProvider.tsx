"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

interface Preferences {
  theme: "light" | "dark";
  sound: boolean;
  reducedMotion: boolean;
}

interface PreferencesContextValue extends Preferences {
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setSound: (sound: boolean) => void;
  toggleSound: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const STORAGE_KEY = "arcanum-preferences";

function loadPreferences(): Preferences {
  if (typeof window === "undefined") {
    return { theme: "dark", sound: true, reducedMotion: false };
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    /* ignore */
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return { theme: prefersDark ? "dark" : "light", sound: true, reducedMotion };
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<Preferences>({
    theme: "dark",
    sound: true,
    reducedMotion: false,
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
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

  return (
    <PreferencesContext.Provider
      value={{ ...prefs, setTheme, toggleTheme, setSound, toggleSound }}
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
