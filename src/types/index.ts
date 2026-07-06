export const ANSWER_VALUES = [
  "yes",
  "probably",
  "unknown",
  "probably_not",
  "no",
] as const;

export type AnswerValue = (typeof ANSWER_VALUES)[number];

export const ANSWER_WEIGHTS: Record<AnswerValue, number> = {
  yes: 2,
  probably: 1,
  unknown: 0,
  probably_not: -1,
  no: -2,
};

export const ANSWER_LABELS: Record<AnswerValue, string> = {
  yes: "Yes",
  probably: "Probably",
  unknown: "I don't know",
  probably_not: "Probably not",
  no: "No",
};

export const ANSWER_SHORTCUTS: Record<string, AnswerValue> = {
  "1": "yes",
  "2": "probably",
  "3": "unknown",
  "4": "probably_not",
  "5": "no",
};

export const CATEGORIES = [
  "any",
  "fictional",
  "real",
  "athletes",
  "musicians",
  "movies_tv",
  "video_games",
  "internet",
  "historical",
  "animated",
  "superheroes",
  "scientists",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  any: "Any character",
  fictional: "Fictional characters",
  real: "Real people",
  athletes: "Athletes",
  musicians: "Musicians",
  movies_tv: "Movie & TV characters",
  video_games: "Video game characters",
  internet: "Internet & creators",
  historical: "Historical figures",
  animated: "Animated characters",
  superheroes: "Superheroes",
  scientists: "Scientists & inventors",
};

export type GameStatus =
  | "active"
  | "guessing"
  | "won"
  | "lost"
  | "teaching"
  | "abandoned";

export type ModerationStatus = "pending" | "approved" | "rejected" | "archived";

export type UserRole = "user" | "moderator" | "admin";

export interface CharacterProfile {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: Category;
  isReal: boolean;
  imageUrl: string | null;
  popularity: number;
  answers: Map<string, { value: AnswerValue; confidence: number }>;
}

export interface QuestionProfile {
  id: string;
  text: string;
  category: Category | "any";
  reliability: number;
  timesAsked: number;
}

export interface GameAnswer {
  questionId: string;
  value: AnswerValue;
  order: number;
}

export interface CandidateScore {
  characterId: string;
  score: number;
  probability: number;
  contradictions: number;
}

export interface InferenceState {
  candidates: CandidateScore[];
  askedQuestionIds: string[];
  rejectedCharacterIds: string[];
  questionCount: number;
}

export interface GuessResult {
  shouldGuess: boolean;
  characterId: string | null;
  confidence: number;
  reason: string;
}

export interface DailyChallengeInfo {
  date: string;
  characterId: string;
  completed: boolean;
  questionsUsed: number | null;
}

export const ENGINE_CONFIG = {
  MIN_QUESTIONS_BEFORE_GUESS: 6,
  MAX_QUESTIONS: 25,
  GUESS_CONFIDENCE_THRESHOLD: 0.58,
  GUESS_MARGIN_THRESHOLD: 0.12,
  REJECTED_PENALTY: 8,
  CONTRADICTION_PENALTY: 1.5,
  UNKNOWN_DISCOUNT: 0.3,
  POPULARITY_WEIGHT: 0.015,
} as const;
