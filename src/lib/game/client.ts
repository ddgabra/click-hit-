import {
  CHARACTERS,
  QUESTIONS,
  QUESTION_DEPENDENCIES,
} from "@/data";
import {
  filterCharactersByCategory,
  scoreAllCandidates,
  selectNextQuestion,
  shouldMakeGuess,
} from "@/lib/inference/engine";
import {
  CandidateScore,
  CategoryId,
  CharacterProfile,
  ENGINE_CONFIG,
  GameAnswer,
  GamePhase,
  GuessResult,
  QuestionProfile,
  SavedGame,
} from "@/types";

export interface GameRuntimeState {
  categoryId: CategoryId;
  phase: GamePhase;
  characters: CharacterProfile[];
  questions: QuestionProfile[];
  answers: GameAnswer[];
  rejectedCharacterIds: string[];
  guessCount: number;
  startedAt: string;
  currentQuestion: QuestionProfile | null;
  currentGuess: CharacterProfile | null;
  scores: CandidateScore[];
  guessResult: GuessResult;
  revealedCharacterName?: string;
}

function toProfiles(): {
  characters: CharacterProfile[];
  questions: QuestionProfile[];
} {
  return {
    characters: CHARACTERS.map((c) => ({
      ...c,
      popularityWeight: c.popularityWeight ?? 0.5,
    })),
    questions: QUESTIONS.map((q) => ({
      ...q,
      priority: q.priority ?? 0,
      tags: q.tags ?? [],
    })),
  };
}

function computeState(
  categoryId: CategoryId,
  answers: GameAnswer[],
  rejectedCharacterIds: string[],
  guessCount: number,
  allCharacters: CharacterProfile[],
  allQuestions: QuestionProfile[]
): Pick<
  GameRuntimeState,
  "scores" | "currentQuestion" | "currentGuess" | "guessResult" | "phase"
> {
  const characters = filterCharactersByCategory(allCharacters, categoryId);
  const scores = scoreAllCandidates(characters, answers, rejectedCharacterIds);
  const askedIds = answers.map((a) => a.questionId);
  const guessResult = shouldMakeGuess(
    scores,
    answers.length,
    rejectedCharacterIds,
    guessCount
  );

  if (guessResult.shouldGuess && guessResult.characterId) {
    const currentGuess =
      characters.find((c) => c.id === guessResult.characterId) ?? null;
    return {
      scores,
      currentQuestion: null,
      currentGuess,
      guessResult,
      phase: "guessing",
    };
  }

  if (
    guessResult.reason === "max_guesses" ||
    (guessResult.reason === "no_candidates" && answers.length > 0)
  ) {
    return {
      scores,
      currentQuestion: null,
      currentGuess: null,
      guessResult,
      phase: "defeat",
    };
  }

  const nextQuestion = selectNextQuestion(
    allQuestions,
    characters,
    scores,
    askedIds,
    answers,
    QUESTION_DEPENDENCIES
  );

  if (!nextQuestion && answers.length > 0) {
    const top = scores.find(
      (s) => !rejectedCharacterIds.includes(s.characterId)
    );
    if (top) {
      return {
        scores,
        currentQuestion: null,
        currentGuess: characters.find((c) => c.id === top.characterId) ?? null,
        guessResult: {
          shouldGuess: true,
          characterId: top.characterId,
          confidence: top.probability,
          reason: "no_questions",
        },
        phase: "guessing",
      };
    }
    return {
      scores,
      currentQuestion: null,
      currentGuess: null,
      guessResult,
      phase: "defeat",
    };
  }

  return {
    scores,
    currentQuestion: nextQuestion,
    currentGuess: null,
    guessResult,
    phase: "questioning",
  };
}

export function createNewGame(categoryId: CategoryId): GameRuntimeState {
  const { characters: allCharacters, questions } = toProfiles();
  const startedAt = new Date().toISOString();
  const computed = computeState(categoryId, [], [], 0, allCharacters, questions);

  return {
    categoryId,
    phase: "ready",
    characters: filterCharactersByCategory(allCharacters, categoryId),
    questions,
    answers: [],
    rejectedCharacterIds: [],
    guessCount: 0,
    startedAt,
    currentQuestion: null,
    currentGuess: null,
    scores: computed.scores,
    guessResult: computed.guessResult,
  };
}

export function startQuestioning(state: GameRuntimeState): GameRuntimeState {
  const { characters: allCharacters } = toProfiles();
  const computed = computeState(
    state.categoryId,
    state.answers,
    state.rejectedCharacterIds,
    state.guessCount,
    allCharacters,
    state.questions
  );

  return {
    ...state,
    ...computed,
    characters: filterCharactersByCategory(allCharacters, state.categoryId),
  };
}

export function submitAnswer(
  state: GameRuntimeState,
  answer: boolean
): GameRuntimeState {
  if (!state.currentQuestion) return state;

  const { characters: allCharacters } = toProfiles();
  const answers: GameAnswer[] = [
    ...state.answers,
    {
      questionId: state.currentQuestion.id,
      answer,
      order: state.answers.length,
    },
  ];

  const computed = computeState(
    state.categoryId,
    answers,
    state.rejectedCharacterIds,
    state.guessCount,
    allCharacters,
    state.questions
  );

  return {
    ...state,
    answers,
    ...computed,
    characters: filterCharactersByCategory(allCharacters, state.categoryId),
  };
}

export function backtrack(state: GameRuntimeState): GameRuntimeState {
  if (state.answers.length === 0) return state;

  const { characters: allCharacters } = toProfiles();
  const lastOrder = state.answers[state.answers.length - 1].order;
  const answers = state.answers.filter((a) => a.order < lastOrder);

  const computed = computeState(
    state.categoryId,
    answers,
    state.rejectedCharacterIds,
    state.guessCount,
    allCharacters,
    state.questions
  );

  return {
    ...state,
    answers,
    ...computed,
    characters: filterCharactersByCategory(allCharacters, state.categoryId),
  };
}

export function acceptGuess(state: GameRuntimeState): GameRuntimeState {
  return { ...state, phase: "won" };
}

export function rejectGuess(state: GameRuntimeState): GameRuntimeState {
  if (!state.currentGuess) return state;

  const { characters: allCharacters } = toProfiles();
  const rejectedCharacterIds = [
    ...state.rejectedCharacterIds,
    state.currentGuess.id,
  ];
  const guessCount = state.guessCount + 1;

  const computed = computeState(
    state.categoryId,
    state.answers,
    rejectedCharacterIds,
    guessCount,
    allCharacters,
    state.questions
  );

  return {
    ...state,
    rejectedCharacterIds,
    guessCount,
    ...computed,
    characters: filterCharactersByCategory(allCharacters, state.categoryId),
  };
}

export function enterDefeat(
  state: GameRuntimeState,
  revealedName: string
): GameRuntimeState {
  return {
    ...state,
    phase: "defeat",
    revealedCharacterName: revealedName,
  };
}

export function toSavedGame(state: GameRuntimeState): SavedGame {
  return {
    version: ENGINE_CONFIG.SAVED_GAME_VERSION,
    categoryId: state.categoryId,
    phase: state.phase === "ready" ? "ready" : state.phase,
    answers: state.answers.map(({ questionId, answer }) => ({
      questionId,
      answer,
    })),
    rejectedCharacterIds: state.rejectedCharacterIds,
    guessCount: state.guessCount,
    startedAt: state.startedAt,
    currentQuestionId: state.currentQuestion?.id ?? null,
    revealedCharacterName: state.revealedCharacterName,
  };
}

export function fromSavedGame(saved: SavedGame): GameRuntimeState | null {
  if (saved.version !== ENGINE_CONFIG.SAVED_GAME_VERSION) return null;

  const { characters: allCharacters, questions } = toProfiles();
  const answers: GameAnswer[] = saved.answers.map((a, i) => ({
    questionId: a.questionId,
    answer: a.answer,
    order: i,
  }));

  const base: GameRuntimeState = {
    categoryId: saved.categoryId,
    phase: saved.phase,
    characters: filterCharactersByCategory(allCharacters, saved.categoryId),
    questions,
    answers,
    rejectedCharacterIds: saved.rejectedCharacterIds,
    guessCount: saved.guessCount,
    startedAt: saved.startedAt,
    currentQuestion: null,
    currentGuess: null,
    scores: [],
    guessResult: {
      shouldGuess: false,
      characterId: null,
      confidence: 0,
      reason: "",
    },
    revealedCharacterName: saved.revealedCharacterName,
  };

  if (saved.phase === "ready") return base;

  const computed = computeState(
    saved.categoryId,
    answers,
    saved.rejectedCharacterIds,
    saved.guessCount,
    allCharacters,
    questions
  );

  return { ...base, ...computed };
}

export function getQuestionText(
  questions: QuestionProfile[],
  questionId: string
): string {
  return questions.find((q) => q.id === questionId)?.text ?? "";
}

export function exportSuggestedCharacter(
  name: string,
  categoryId: string,
  answers: GameAnswer[],
  questions: QuestionProfile[]
): object {
  const answerMap: Record<string, boolean> = {};
  for (const a of answers) {
    answerMap[a.questionId] = a.answer;
  }
  return {
    suggestedCharacter: name,
    category: categoryId,
    answers: answerMap,
    questionsAsked: answers.map((a) => ({
      id: a.questionId,
      text: getQuestionText(questions, a.questionId),
      answer: a.answer,
    })),
  };
}
