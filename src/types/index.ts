export type CategoryId =
  | "any"
  | "fictional"
  | "real"
  | "movies_tv"
  | "animated"
  | "video_games"
  | "superheroes"
  | "musicians"
  | "athletes"
  | "historical"
  | "internet";

export type GamePhase =
  | "category"
  | "ready"
  | "questioning"
  | "guessing"
  | "won"
  | "lost"
  | "defeat";

export type GameStatus = "active" | "paused" | "completed";

export interface CharacterProfile {
  id: string;
  name: string;
  alternateNames?: string[];
  description: string;
  categoryIds: string[];
  image?: string;
  imageAlt?: string;
  answers: Record<string, boolean>;
  popularityWeight: number;
}

export interface QuestionProfile {
  id: string;
  text: string;
  categoryIds?: string[];
  priority: number;
  tags: string[];
}

export interface QuestionCondition {
  questionId: string;
  dependsOnQuestionId: string;
  requiredAnswer: boolean;
}

export interface GameAnswer {
  questionId: string;
  answer: boolean;
  order: number;
}

export interface CandidateScore {
  characterId: string;
  score: number;
  probability: number;
  contradictions: number;
  matches: number;
}

export interface GuessResult {
  shouldGuess: boolean;
  characterId: string | null;
  confidence: number;
  reason: string;
}

export interface SavedGame {
  version: number;
  categoryId: CategoryId;
  phase: GamePhase;
  answers: Array<{ questionId: string; answer: boolean }>;
  rejectedCharacterIds: string[];
  guessCount: number;
  startedAt: string;
  currentQuestionId: string | null;
  revealedCharacterName?: string;
}

export interface LocalStats {
  gamesPlayed: number;
  correctGuesses: number;
  incorrectGames: number;
  totalQuestionsOnWins: number;
  fastestWinMs: number | null;
  currentStreak: number;
  longestStreak: number;
  bestQuestionCount: number | null;
  lastCategoryId: CategoryId;
  recentResults: Array<{
    won: boolean;
    questionsAsked: number;
    durationMs: number;
    at: string;
  }>;
}

export interface Preferences {
  theme: "light" | "dark";
  sound: boolean;
  music: boolean;
  reducedMotion: boolean;
  developerMode: boolean;
}

export const ENGINE_CONFIG = {
  MIN_QUESTIONS_BEFORE_GUESS: 6,
  MAX_QUESTIONS: 25,
  MAX_GUESSES: 3,
  GUESS_CONFIDENCE_THRESHOLD: 0.55,
  GUESS_MARGIN_THRESHOLD: 0.1,
  REJECTED_PENALTY: 1000,
  MATCH_WEIGHT: 2,
  MISMATCH_WEIGHT: 3,
  CONTRADICTION_PENALTY: 1.5,
  POPULARITY_WEIGHT: 0.02,
  MIN_COVERAGE_RATIO: 0.2,
  SAVED_GAME_VERSION: 1,
} as const;

export const ANSWER_LABELS = { yes: "Yes", no: "No" } as const;
