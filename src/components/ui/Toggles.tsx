"use client";

import { usePreferences } from "@/components/providers/PreferencesProvider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = usePreferences();

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "p-2 rounded-lg text-arcanum-muted hover:text-arcanum-text hover:bg-arcanum-surface transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcanum-accent",
        className
      )}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )}
    </button>
  );
}

export function SoundToggle({ className }: { className?: string }) {
  const { sound, toggleSound } = usePreferences();

  return (
    <button
      onClick={toggleSound}
      className={cn(
        "p-2 rounded-lg text-arcanum-muted hover:text-arcanum-text hover:bg-arcanum-surface transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcanum-accent",
        className
      )}
      aria-label={sound ? "Mute sounds" : "Enable sounds"}
      aria-pressed={sound}
    >
      {sound ? (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
        </svg>
      )}
    </button>
  );
}

export function MusicToggle({ className }: { className?: string }) {
  const { music, toggleMusic } = usePreferences();

  return (
    <button
      onClick={toggleMusic}
      className={cn(
        "p-2 rounded-lg text-arcanum-muted hover:text-arcanum-text hover:bg-arcanum-surface transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcanum-accent",
        className
      )}
      aria-label={music ? "Disable ambient music" : "Enable ambient music"}
      aria-pressed={music}
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
      </svg>
    </button>
  );
}

export function MotionToggle({ className }: { className?: string }) {
  const { reducedMotion, toggleReducedMotion } = usePreferences();

  return (
    <button
      onClick={toggleReducedMotion}
      className={cn(
        "p-2 rounded-lg text-arcanum-muted hover:text-arcanum-text hover:bg-arcanum-surface transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-arcanum-accent",
        className
      )}
      aria-label={reducedMotion ? "Enable animations" : "Reduce motion"}
      aria-pressed={reducedMotion}
    >
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    </button>
  );
}
