import {
  CategoryId,
  ENGINE_CONFIG,
  LocalStats,
  Preferences,
  SavedGame,
} from "@/types";

const KEYS = {
  preferences: "arcanum-preferences",
  stats: "arcanum-stats",
  savedGame: "arcanum-saved-game",
  lastCategory: "arcanum-last-category",
} as const;

const DEFAULT_STATS: LocalStats = {
  gamesPlayed: 0,
  correctGuesses: 0,
  incorrectGames: 0,
  totalQuestionsOnWins: 0,
  fastestWinMs: null,
  currentStreak: 0,
  longestStreak: 0,
  bestQuestionCount: null,
  lastCategoryId: "any",
  recentResults: [],
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadPreferences(): Preferences {
  const stored = readJson<Partial<Preferences>>(KEYS.preferences, {});
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  return {
    theme: stored.theme ?? (prefersDark ? "dark" : "light"),
    sound: stored.sound ?? true,
    music: stored.music ?? false,
    reducedMotion: stored.reducedMotion ?? reducedMotion,
    developerMode: stored.developerMode ?? false,
  };
}

export function savePreferences(prefs: Preferences): void {
  writeJson(KEYS.preferences, prefs);
}

export function loadStats(): LocalStats {
  return { ...DEFAULT_STATS, ...readJson(KEYS.stats, DEFAULT_STATS) };
}

export function saveStats(stats: LocalStats): void {
  writeJson(KEYS.stats, stats);
}

export function recordWin(questionsAsked: number, durationMs: number): LocalStats {
  const stats = loadStats();
  stats.gamesPlayed += 1;
  stats.correctGuesses += 1;
  stats.totalQuestionsOnWins += questionsAsked;
  stats.currentStreak += 1;
  stats.longestStreak = Math.max(stats.longestStreak, stats.currentStreak);

  if (stats.fastestWinMs === null || durationMs < stats.fastestWinMs) {
    stats.fastestWinMs = durationMs;
  }
  if (stats.bestQuestionCount === null || questionsAsked < stats.bestQuestionCount) {
    stats.bestQuestionCount = questionsAsked;
  }

  stats.recentResults = [
    { won: true, questionsAsked, durationMs, at: new Date().toISOString() },
    ...stats.recentResults,
  ].slice(0, 10);

  saveStats(stats);
  return stats;
}

export function recordLoss(questionsAsked: number, durationMs: number): LocalStats {
  const stats = loadStats();
  stats.gamesPlayed += 1;
  stats.incorrectGames += 1;
  stats.currentStreak = 0;
  stats.recentResults = [
    { won: false, questionsAsked, durationMs, at: new Date().toISOString() },
    ...stats.recentResults,
  ].slice(0, 10);
  saveStats(stats);
  return stats;
}

export function getAccuracy(stats: LocalStats): number {
  if (stats.gamesPlayed === 0) return 0;
  return Math.round((stats.correctGuesses / stats.gamesPlayed) * 100);
}

export function getAverageQuestions(stats: LocalStats): number {
  if (stats.correctGuesses === 0) return 0;
  return Math.round(stats.totalQuestionsOnWins / stats.correctGuesses);
}

export function saveGame(game: SavedGame): void {
  writeJson(KEYS.savedGame, game);
}

export function loadGame(): SavedGame | null {
  const game = readJson<SavedGame | null>(KEYS.savedGame, null);
  if (!game || game.version !== ENGINE_CONFIG.SAVED_GAME_VERSION) {
    return null;
  }
  return game;
}

export function clearSavedGame(): void {
  localStorage.removeItem(KEYS.savedGame);
}

export function hasResumableGame(): boolean {
  const game = loadGame();
  return (
    game !== null &&
    ["ready", "questioning", "guessing"].includes(game.phase)
  );
}

export function saveLastCategory(categoryId: CategoryId): void {
  localStorage.setItem(KEYS.lastCategory, categoryId);
}

export function loadLastCategory(): CategoryId {
  const val = localStorage.getItem(KEYS.lastCategory);
  return (val as CategoryId) ?? "any";
}

export function resetAllLocalData(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

export function getStatsSummary() {
  const stats = loadStats();
  return {
    gamesPlayed: stats.gamesPlayed,
    correctGuesses: stats.correctGuesses,
    accuracy: getAccuracy(stats),
    averageQuestions: getAverageQuestions(stats),
    longestStreak: stats.longestStreak,
    bestQuestionCount: stats.bestQuestionCount,
  };
}
