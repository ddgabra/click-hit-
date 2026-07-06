import { getDb, schema } from "@/lib/db";
import { eq, and, desc, sql, gte } from "drizzle-orm";
import { nanoid } from "nanoid";
import {
  scoreAllCandidates,
  selectNextQuestion,
  shouldMakeGuess,
  recalculateAfterBacktrack,
  confidenceLabel,
} from "@/lib/inference";
import {
  AnswerValue,
  Category,
  CharacterProfile,
  GameAnswer,
  QuestionProfile,
} from "@/types";

export async function loadGameData(category: Category, packId?: string) {
  const db = getDb();

  let charQuery = db
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.moderationStatus, "approved"));

  const chars = await charQuery;
  const filtered =
    category === "any"
      ? chars.filter((c) => !c.packId)
      : chars.filter(
          (c) =>
            !c.packId &&
            (c.category === category || category === "fictional"
              ? !c.isReal
              : category === "real"
                ? c.isReal
                : c.category === category)
        );

  if (packId) {
    const packChars = chars.filter((c) => c.packId === packId);
    filtered.push(...packChars);
  }

  const questions = await db
    .select()
    .from(schema.questions)
    .where(eq(schema.questions.moderationStatus, "approved"));

  const allCQ = await db.select().from(schema.characterQuestions);

  const characters: CharacterProfile[] = filtered.map((c) => {
    const answers = new Map<string, { value: AnswerValue; confidence: number }>();
    for (const cq of allCQ.filter((r) => r.characterId === c.id)) {
      answers.set(cq.questionId, {
        value: cq.expectedValue as AnswerValue,
        confidence: cq.confidence,
      });
    }
    return {
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      category: c.category as CharacterProfile["category"],
      isReal: c.isReal,
      imageUrl: c.imageUrl,
      popularity: c.popularity,
      answers,
    };
  });

  const questionProfiles: QuestionProfile[] = questions.map((q) => ({
    id: q.id,
    text: q.text,
    category: q.category as QuestionProfile["category"],
    reliability: q.reliability,
    timesAsked: q.timesAsked,
  }));

  return { characters, questions: questionProfiles };
}

export async function startGame(params: {
  sessionId: string;
  userId?: string;
  category: Category;
  packId?: string;
  isDailyChallenge?: boolean;
}) {
  const db = getDb();
  const gameId = nanoid();
  const now = new Date();
  let dailyDate: string | undefined;

  if (params.isDailyChallenge) {
    dailyDate = new Date().toISOString().split("T")[0];
    const existing = await db
      .select()
      .from(schema.dailyChallengeResults)
      .where(
        and(
          eq(schema.dailyChallengeResults.date, dailyDate),
          params.userId
            ? eq(schema.dailyChallengeResults.userId, params.userId)
            : eq(schema.dailyChallengeResults.sessionId, params.sessionId)
        )
      );
    if (existing.length > 0) {
      throw new Error("Daily challenge already completed today");
    }
  }

  await db.insert(schema.games).values({
    id: gameId,
    userId: params.userId ?? null,
    sessionId: params.sessionId,
    category: params.category,
    packId: params.packId ?? null,
    isDailyChallenge: params.isDailyChallenge ?? false,
    dailyDate: dailyDate ?? null,
    status: "active",
    startedAt: now,
    questionCount: 0,
  });

  const { characters, questions } = await loadGameData(
    params.category,
    params.packId
  );

  const scores = scoreAllCandidates(characters, [], []);
  const nextQuestion = selectNextQuestion(questions, characters, scores, []);

  if (!nextQuestion) {
    throw new Error("No questions available");
  }

  return {
    gameId,
    question: nextQuestion,
    questionNumber: 1,
    progress: 0,
    candidateCount: characters.length,
  };
}

export async function getGameState(gameId: string) {
  const db = getDb();
  const game = await db
    .select()
    .from(schema.games)
    .where(eq(schema.games.id, gameId))
    .then((r) => r[0]);

  if (!game) return null;

  const answers = await db
    .select()
    .from(schema.gameAnswers)
    .where(eq(schema.gameAnswers.gameId, gameId))
    .orderBy(schema.gameAnswers.answerOrder);

  const guesses = await db
    .select()
    .from(schema.guesses)
    .where(eq(schema.guesses.gameId, gameId))
    .orderBy(schema.guesses.guessOrder);

  const rejectedIds = guesses
    .filter((g) => g.accepted === false)
    .map((g) => g.characterId);

  const { characters, questions } = await loadGameData(
    game.category as Category,
    game.packId ?? undefined
  );

  const gameAnswers: GameAnswer[] = answers.map((a) => ({
    questionId: a.questionId,
    value: a.answerValue as AnswerValue,
    order: a.answerOrder,
  }));

  const scores = scoreAllCandidates(characters, gameAnswers, rejectedIds);
  const askedIds = gameAnswers.map((a) => a.questionId);
  const guessResult = shouldMakeGuess(
    scores,
    gameAnswers.length,
    rejectedIds
  );

  let currentQuestion = null;
  if (game.status === "active" && !guessResult.shouldGuess) {
    currentQuestion = selectNextQuestion(
      questions,
      characters,
      scores,
      askedIds
    );
  }

  let guessCharacter = null;
  if (guessResult.shouldGuess && guessResult.characterId) {
    const char = await db
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, guessResult.characterId))
      .then((r) => r[0]);
    if (char) {
      guessCharacter = {
        id: char.id,
        name: char.name,
        description: char.description,
        category: char.category,
        imageUrl: char.imageUrl,
        confidence: guessResult.confidence,
        confidenceLabel: confidenceLabel(guessResult.confidence),
      };
    }
  }

  const answerHistory = await Promise.all(
    answers.map(async (a) => {
      const q = questions.find((q) => q.id === a.questionId);
      return {
        questionId: a.questionId,
        questionText: q?.text ?? "",
        value: a.answerValue as AnswerValue,
        order: a.answerOrder,
      };
    })
  );

  return {
    game,
    answers: answerHistory,
    guesses,
    rejectedIds,
    currentQuestion,
    guessCharacter,
    shouldGuess: guessResult.shouldGuess,
    questionNumber: gameAnswers.length + (guessResult.shouldGuess ? 0 : 1),
    progress: Math.min(
      100,
      Math.round((gameAnswers.length / 20) * 100)
    ),
    candidateCount: scores.filter((s) => s.probability > 0.01).length,
    topConfidence: scores[0]?.probability ?? 0,
  };
}

export async function submitAnswer(
  gameId: string,
  questionId: string,
  value: AnswerValue
) {
  const db = getDb();
  const game = await db
    .select()
    .from(schema.games)
    .where(eq(schema.games.id, gameId))
    .then((r) => r[0]);

  if (!game || game.status !== "active") {
    throw new Error("Game not active");
  }

  const existing = await db
    .select()
    .from(schema.gameAnswers)
    .where(
      and(
        eq(schema.gameAnswers.gameId, gameId),
        eq(schema.gameAnswers.questionId, questionId)
      )
    );

  if (existing.length > 0) {
    throw new Error("Question already answered");
  }

  const order = game.questionCount;
  const answerId = nanoid();

  await db.insert(schema.gameAnswers).values({
    id: answerId,
    gameId,
    questionId,
    answerValue: value,
    answerOrder: order,
  });

  await db
    .update(schema.games)
    .set({ questionCount: order + 1 })
    .where(eq(schema.games.id, gameId));

  await db
    .update(schema.questions)
    .set({ timesAsked: sql`${schema.questions.timesAsked} + 1` })
    .where(eq(schema.questions.id, questionId));

  return getGameState(gameId);
}

export async function backtrackAnswer(gameId: string) {
  const db = getDb();
  const game = await db
    .select()
    .from(schema.games)
    .where(eq(schema.games.id, gameId))
    .then((r) => r[0]);

  if (!game || game.status !== "active") {
    throw new Error("Game not active");
  }

  const answers = await db
    .select()
    .from(schema.gameAnswers)
    .where(eq(schema.gameAnswers.gameId, gameId))
    .orderBy(desc(schema.gameAnswers.answerOrder));

  if (answers.length === 0) {
    throw new Error("No answers to undo");
  }

  const last = answers[0];
  await db
    .delete(schema.gameAnswers)
    .where(eq(schema.gameAnswers.id, last.id));

  await db
    .update(schema.games)
    .set({ questionCount: Math.max(0, game.questionCount - 1) })
    .where(eq(schema.games.id, gameId));

  return getGameState(gameId);
}

export async function submitGuess(
  gameId: string,
  characterId: string,
  confidence: number
) {
  const db = getDb();
  const existingGuesses = await db
    .select()
    .from(schema.guesses)
    .where(eq(schema.guesses.gameId, gameId));

  const guessId = nanoid();
  await db.insert(schema.guesses).values({
    id: guessId,
    gameId,
    characterId,
    confidence,
    guessOrder: existingGuesses.length,
  });

  await db
    .update(schema.games)
    .set({ status: "guessing" })
    .where(eq(schema.games.id, gameId));

  return { guessId };
}

export async function respondToGuess(
  gameId: string,
  guessId: string,
  accepted: boolean,
  notTheCharacter?: boolean
) {
  const db = getDb();
  const game = await db
    .select()
    .from(schema.games)
    .where(eq(schema.games.id, gameId))
    .then((r) => r[0]);

  if (!game) throw new Error("Game not found");

  const guess = await db
    .select()
    .from(schema.guesses)
    .where(eq(schema.guesses.id, guessId))
    .then((r) => r[0]);

  if (!guess) throw new Error("Guess not found");

  await db
    .update(schema.guesses)
    .set({ accepted })
    .where(eq(schema.guesses.id, guessId));

  const now = new Date();
  const durationMs = now.getTime() - game.startedAt.getTime();

  if (accepted) {
    await db
      .update(schema.games)
      .set({
        status: "won",
        completedAt: now,
        correctCharacterId: guess.characterId,
        finalResult: "correct",
        durationMs,
      })
      .where(eq(schema.games.id, gameId));

    if (game.userId) {
      await updateUserStats(game.userId, {
        won: true,
        questions: game.questionCount,
        durationMs,
        category: game.category,
      });
    }

    if (game.isDailyChallenge && game.dailyDate) {
      await db.insert(schema.dailyChallengeResults).values({
        id: nanoid(),
        date: game.dailyDate,
        userId: game.userId,
        sessionId: game.sessionId,
        gameId,
        questionsUsed: game.questionCount,
      });
    }

    const char = await db
      .select()
      .from(schema.characters)
      .where(eq(schema.characters.id, guess.characterId))
      .then((r) => r[0]);

    return {
      status: "won" as const,
      character: char,
      questionsAsked: game.questionCount,
      durationMs,
      confidence: guess.confidence,
    };
  }

  if (notTheCharacter) {
    await db
      .update(schema.games)
      .set({
        status: "teaching",
        finalResult: "not_found",
        completedAt: now,
        durationMs,
      })
      .where(eq(schema.games.id, gameId));
    return { status: "teaching" as const };
  }

  await db
    .update(schema.games)
    .set({ status: "active" })
    .where(eq(schema.games.id, gameId));

  return getGameState(gameId);
}

async function updateUserStats(
  userId: string,
  data: {
    won: boolean;
    questions: number;
    durationMs: number;
    category: string;
  }
) {
  const db = getDb();
  const stats = await db
    .select()
    .from(schema.userStats)
    .where(eq(schema.userStats.userId, userId))
    .then((r) => r[0]);

  if (!stats) {
    await db.insert(schema.userStats).values({ userId });
  }

  const current = stats ?? {
    gamesPlayed: 0,
    successfulGuesses: 0,
    totalQuestions: 0,
    fastestGuess: null as number | null,
    currentStreak: 0,
    longestStreak: 0,
    categoriesPlayedJson: "[]",
    achievementsJson: "[]",
  };

  const categories: string[] = JSON.parse(current.categoriesPlayedJson);
  if (!categories.includes(data.category)) {
    categories.push(data.category);
  }

  const achievements: string[] = JSON.parse(current.achievementsJson);
  if (data.won && !achievements.includes("first_win")) {
    achievements.push("first_win");
  }
  if (data.won && data.questions < 15 && !achievements.includes("quick_15")) {
    achievements.push("quick_15");
  }
  if (data.won && data.questions < 10 && !achievements.includes("quick_10")) {
    achievements.push("quick_10");
  }
  if (categories.length >= 5 && !achievements.includes("five_categories")) {
    achievements.push("five_categories");
  }

  const newStreak = data.won ? current.currentStreak + 1 : 0;

  await db
    .update(schema.userStats)
    .set({
      gamesPlayed: current.gamesPlayed + 1,
      successfulGuesses: data.won
        ? current.successfulGuesses + 1
        : current.successfulGuesses,
      totalQuestions: current.totalQuestions + data.questions,
      fastestGuess:
        data.won &&
        (current.fastestGuess === null || data.questions < current.fastestGuess)
          ? data.questions
          : current.fastestGuess,
      currentStreak: newStreak,
      longestStreak: Math.max(current.longestStreak, newStreak),
      categoriesPlayedJson: JSON.stringify(categories),
      achievementsJson: JSON.stringify(achievements),
      lastPlayedDate: new Date().toISOString().split("T")[0],
    })
    .where(eq(schema.userStats.userId, userId));
}

export async function submitCharacter(params: {
  gameId: string;
  name: string;
  description: string;
  category: Category;
  questionAnswers: Array<{ questionText: string; answer: AnswerValue }>;
  submitterId?: string;
  submitterSessionId: string;
}) {
  const db = getDb();

  const duplicates = await db
    .select()
    .from(schema.characters)
    .where(
      sql`LOWER(${schema.characters.name}) = LOWER(${params.name})`
    );

  const submissionId = nanoid();
  await db.insert(schema.characterSubmissions).values({
    id: submissionId,
    submittedName: params.name,
    description: params.description,
    category: params.category,
    questionsJson: JSON.stringify(params.questionAnswers),
    submitterId: params.submitterId ?? null,
    submitterSessionId: params.submitterSessionId,
    duplicateMatchId: duplicates[0]?.id ?? null,
    moderationStatus: "pending",
  });

  await db
    .update(schema.games)
    .set({ status: "lost", finalResult: "submitted" })
    .where(eq(schema.games.id, params.gameId));

  return { submissionId, hasDuplicate: duplicates.length > 0 };
}

export async function getGlobalStats() {
  const db = getDb();
  const totalGames = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.games);
  const totalWins = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.games)
    .where(eq(schema.games.finalResult, "correct"));
  const totalChars = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.characters)
    .where(eq(schema.characters.moderationStatus, "approved"));

  return {
    gamesPlayed: totalGames[0]?.count ?? 0,
    successfulGuesses: totalWins[0]?.count ?? 0,
    charactersKnown: totalChars[0]?.count ?? 0,
  };
}

export async function getDailyChallenge(sessionId: string, userId?: string) {
  const db = getDb();
  const today = new Date().toISOString().split("T")[0];

  const challenge = await db
    .select()
    .from(schema.dailyChallenges)
    .where(eq(schema.dailyChallenges.date, today))
    .then((r) => r[0]);

  if (!challenge) return null;

  const completed = await db
    .select()
    .from(schema.dailyChallengeResults)
    .where(
      and(
        eq(schema.dailyChallengeResults.date, today),
        userId
          ? eq(schema.dailyChallengeResults.userId, userId)
          : eq(schema.dailyChallengeResults.sessionId, sessionId)
      )
    );

  return {
    date: today,
    completed: completed.length > 0,
    questionsUsed: completed[0]?.questionsUsed ?? null,
  };
}

export async function processGuessIfReady(gameId: string) {
  const state = await getGameState(gameId);
  if (!state) throw new Error("Game not found");

  if (state.shouldGuess && state.guessCharacter) {
    await submitGuess(
      gameId,
      state.guessCharacter.id,
      state.guessCharacter.confidence
    );
    return getGameState(gameId);
  }

  return state;
}
