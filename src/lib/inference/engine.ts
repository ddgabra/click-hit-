import {
  CandidateScore,
  CharacterProfile,
  ENGINE_CONFIG,
  GameAnswer,
  GuessResult,
  QuestionCondition,
  QuestionProfile,
} from "@/types";

function binaryEntropy(p: number): number {
  if (p <= 0 || p >= 1) return 0;
  return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
}

export function scoreCandidate(
  character: CharacterProfile,
  answers: GameAnswer[],
  rejectedIds: string[]
): CandidateScore {
  if (rejectedIds.includes(character.id)) {
    return {
      characterId: character.id,
      score: -ENGINE_CONFIG.REJECTED_PENALTY,
      probability: 0,
      contradictions: 0,
      matches: 0,
    };
  }

  let score = character.popularityWeight * ENGINE_CONFIG.POPULARITY_WEIGHT;
  let contradictions = 0;
  let matches = 0;
  let answered = 0;

  for (const answer of answers) {
    const expected = character.answers[answer.questionId];
    if (expected === undefined) continue;

    answered++;
    if (expected === answer.answer) {
      matches++;
      score += ENGINE_CONFIG.MATCH_WEIGHT;
    } else {
      contradictions++;
      score -= ENGINE_CONFIG.MISMATCH_WEIGHT;
    }
  }

  score -= contradictions * ENGINE_CONFIG.CONTRADICTION_PENALTY;

  if (answers.length > 0 && answered > 0) {
    const coverage = answered / answers.length;
    score *= 0.5 + coverage * 0.5;
  }

  return {
    characterId: character.id,
    score,
    probability: 0,
    contradictions,
    matches,
  };
}

export function scoreAllCandidates(
  characters: CharacterProfile[],
  answers: GameAnswer[],
  rejectedIds: string[]
): CandidateScore[] {
  const scores = characters.map((c) => scoreCandidate(c, answers, rejectedIds));

  const eligible = scores.filter((s) => !rejectedIds.includes(s.characterId));
  const minScore = Math.min(...eligible.map((s) => s.score), 0);
  const shifted = scores.map((s) => ({
    ...s,
    score: rejectedIds.includes(s.characterId)
      ? s.score
      : s.score - minScore + 0.001,
  }));

  const total = shifted
    .filter((s) => !rejectedIds.includes(s.characterId))
    .reduce((sum, s) => sum + Math.max(s.score, 0.001), 0);

  return shifted
    .map((s) => ({
      ...s,
      probability:
        rejectedIds.includes(s.characterId) || total <= 0
          ? 0
          : Math.max(s.score, 0.001) / total,
    }))
    .sort((a, b) => b.probability - a.probability);
}

export function isQuestionEligible(
  questionId: string,
  answers: GameAnswer[],
  dependencies: QuestionCondition[]
): boolean {
  for (const dep of dependencies) {
    if (dep.questionId !== questionId) continue;
    const parent = answers.find((a) => a.questionId === dep.dependsOnQuestionId);
    if (!parent || parent.answer !== dep.requiredAnswer) return false;
  }
  return true;
}

export function calculateInformationGain(
  question: QuestionProfile,
  characters: CharacterProfile[],
  currentScores: CandidateScore[]
): number {
  const weightMap = new Map(
    currentScores.map((s) => [s.characterId, s.probability])
  );

  let yesWeight = 0;
  let noWeight = 0;
  let coveredWeight = 0;
  const totalWeight = currentScores
    .filter((s) => s.probability > 0.001)
    .reduce((sum, s) => sum + s.probability, 0);

  if (totalWeight <= 0) return -1;

  for (const char of characters) {
    const weight = weightMap.get(char.id) ?? 0;
    if (weight <= 0.001) continue;

    const answer = char.answers[question.id];
    if (answer === undefined) continue;

    coveredWeight += weight;
    if (answer) yesWeight += weight;
    else noWeight += weight;
  }

  const coverage = coveredWeight / totalWeight;
  if (coverage < ENGINE_CONFIG.MIN_COVERAGE_RATIO) return -1;

  const pYes = yesWeight / coveredWeight;
  const entropy = binaryEntropy(pYes);
  const priorityBoost = (question.priority ?? 0) * 0.05;

  return entropy * coverage + priorityBoost;
}

export function selectNextQuestion(
  questions: QuestionProfile[],
  characters: CharacterProfile[],
  currentScores: CandidateScore[],
  askedIds: string[],
  answers: GameAnswer[],
  dependencies: QuestionCondition[]
): QuestionProfile | null {
  const available = questions.filter(
    (q) =>
      !askedIds.includes(q.id) &&
      isQuestionEligible(q.id, answers, dependencies)
  );

  if (available.length === 0) return null;

  let best: QuestionProfile | null = null;
  let bestGain = -Infinity;

  for (const question of available) {
    const gain = calculateInformationGain(question, characters, currentScores);
    if (gain > bestGain) {
      bestGain = gain;
      best = question;
    }
  }

  return bestGain > 0 ? best : available[0] ?? null;
}

export function shouldMakeGuess(
  scores: CandidateScore[],
  questionCount: number,
  rejectedIds: string[],
  guessCount: number
): GuessResult {
  const eligible = scores.filter(
    (s) => !rejectedIds.includes(s.characterId) && s.probability > 0
  );

  if (eligible.length === 0) {
    return {
      shouldGuess: false,
      characterId: null,
      confidence: 0,
      reason: "no_candidates",
    };
  }

  if (guessCount >= ENGINE_CONFIG.MAX_GUESSES) {
    return {
      shouldGuess: false,
      characterId: null,
      confidence: eligible[0].probability,
      reason: "max_guesses",
    };
  }

  const top = eligible[0];
  const second = eligible[1];
  const margin = second ? top.probability - second.probability : top.probability;

  if (eligible.length === 1 && questionCount >= 3) {
    return {
      shouldGuess: true,
      characterId: top.characterId,
      confidence: top.probability,
      reason: "only_candidate",
    };
  }

  if (questionCount >= ENGINE_CONFIG.MAX_QUESTIONS) {
    return {
      shouldGuess: true,
      characterId: top.characterId,
      confidence: top.probability,
      reason: "max_questions",
    };
  }

  if (questionCount < ENGINE_CONFIG.MIN_QUESTIONS_BEFORE_GUESS) {
    if (top.probability >= 0.92 && margin >= ENGINE_CONFIG.GUESS_MARGIN_THRESHOLD) {
      return {
        shouldGuess: true,
        characterId: top.characterId,
        confidence: top.probability,
        reason: "extreme_confidence",
      };
    }
    return {
      shouldGuess: false,
      characterId: null,
      confidence: top.probability,
      reason: "too_early",
    };
  }

  if (
    top.probability >= ENGINE_CONFIG.GUESS_CONFIDENCE_THRESHOLD &&
    margin >= ENGINE_CONFIG.GUESS_MARGIN_THRESHOLD
  ) {
    return {
      shouldGuess: true,
      characterId: top.characterId,
      confidence: top.probability,
      reason: "confident",
    };
  }

  if (questionCount >= 18 && top.probability >= 0.4 && margin >= 0.08) {
    return {
      shouldGuess: true,
      characterId: top.characterId,
      confidence: top.probability,
      reason: "late_game",
    };
  }

  return {
    shouldGuess: false,
    characterId: null,
    confidence: top.probability,
    reason: "insufficient_confidence",
  };
}

export function recalculateAfterBacktrack(
  characters: CharacterProfile[],
  answers: GameAnswer[],
  rejectedIds: string[],
  questions: QuestionProfile[],
  dependencies: QuestionCondition[],
  truncateToOrder: number
): {
  scores: CandidateScore[];
  truncatedAnswers: GameAnswer[];
  nextQuestion: QuestionProfile | null;
  guess: GuessResult;
} {
  const truncated = answers
    .filter((a) => a.order < truncateToOrder)
    .sort((a, b) => a.order - b.order);

  const scores = scoreAllCandidates(characters, truncated, rejectedIds);
  const askedIds = truncated.map((a) => a.questionId);
  const nextQuestion = selectNextQuestion(
    questions,
    characters,
    scores,
    askedIds,
    truncated,
    dependencies
  );
  const guess = shouldMakeGuess(
    scores,
    truncated.length,
    rejectedIds,
    0
  );

  return { scores, truncatedAnswers: truncated, nextQuestion, guess };
}

export function confidenceLabel(confidence: number): string {
  if (confidence >= 0.9) return "Very confident";
  if (confidence >= 0.75) return "Confident";
  if (confidence >= 0.6) return "Fairly sure";
  if (confidence >= 0.45) return "Taking a guess";
  return "Unsure";
}

export function filterCharactersByCategory(
  characters: CharacterProfile[],
  categoryId: string
): CharacterProfile[] {
  if (categoryId === "any") return characters;
  return characters.filter((c) => c.categoryIds.includes(categoryId));
}
