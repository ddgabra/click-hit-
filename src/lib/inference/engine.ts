import {
  AnswerValue,
  ANSWER_WEIGHTS,
  CandidateScore,
  CharacterProfile,
  ENGINE_CONFIG,
  GameAnswer,
  GuessResult,
  QuestionProfile,
} from "@/types";

const EXPECTED_WEIGHTS: Record<AnswerValue, number> = {
  yes: 2,
  probably: 1,
  unknown: 0,
  probably_not: -1,
  no: -2,
};

function answerDistance(
  playerAnswer: AnswerValue,
  expected: AnswerValue
): number {
  const playerW = ANSWER_WEIGHTS[playerAnswer];
  const expectedW = EXPECTED_WEIGHTS[expected];

  if (playerAnswer === "unknown" || expected === "unknown") {
    return ENGINE_CONFIG.UNKNOWN_DISCOUNT;
  }

  const diff = Math.abs(playerW - expectedW);
  if (diff === 0) return 0;
  if (diff === 1) return 0.5;
  if (diff === 2) return 1.2;
  if (diff === 3) return 2.0;
  return 2.5;
}

export function scoreCandidate(
  character: CharacterProfile,
  answers: GameAnswer[],
  rejectedIds: string[]
): CandidateScore {
  if (rejectedIds.includes(character.id)) {
    return {
      characterId: character.id,
      score: -ENGINE_CONFIG.REJECTED_PENALTY * 10,
      probability: 0,
      contradictions: 0,
    };
  }

  let totalScore = 0;
  let maxPossible = 0;
  let contradictions = 0;
  let matchedQuestions = 0;

  for (const answer of answers) {
    const charAnswer = character.answers.get(answer.questionId);
    if (!charAnswer) continue;

    matchedQuestions++;
    const distance = answerDistance(answer.value, charAnswer.value);
    const weight = charAnswer.confidence;

    if (distance >= 2) {
      contradictions++;
    }

    if (distance === 0) {
      totalScore += 3 * weight;
    } else if (distance <= 1) {
      totalScore += 1.5 * weight;
    } else if (distance <= 2) {
      totalScore -= 0.5 * weight;
    } else {
      totalScore -= 2 * weight;
    }
    maxPossible += 3 * weight;
  }

  const popularityBonus =
    character.popularity * ENGINE_CONFIG.POPULARITY_WEIGHT * answers.length;
  totalScore += popularityBonus;

  const contradictionPenalty =
    contradictions * ENGINE_CONFIG.CONTRADICTION_PENALTY;
  totalScore -= contradictionPenalty;

  const coverage =
    answers.length > 0 ? matchedQuestions / answers.length : 0.5;
  const normalizedScore =
    maxPossible > 0
      ? (totalScore / maxPossible) * coverage
      : character.popularity * 0.1;

  return {
    characterId: character.id,
    score: normalizedScore,
    probability: 0,
    contradictions,
  };
}

export function scoreAllCandidates(
  characters: CharacterProfile[],
  answers: GameAnswer[],
  rejectedIds: string[]
): CandidateScore[] {
  const scores = characters.map((c) =>
    scoreCandidate(c, answers, rejectedIds)
  );

  const minScore = Math.min(...scores.map((s) => s.score));
  const shifted = scores.map((s) => ({
    ...s,
    score: s.score - minScore + 0.001,
  }));

  const total = shifted.reduce((sum, s) => sum + s.score, 0);
  return shifted
    .map((s) => ({
      ...s,
      probability: total > 0 ? s.score / total : 1 / scores.length,
    }))
    .sort((a, b) => b.probability - a.probability);
}

function entropy(probs: number[]): number {
  return probs.reduce((e, p) => {
    if (p <= 0) return e;
    return e - p * Math.log2(p);
  }, 0);
}

export function calculateInformationGain(
  question: QuestionProfile,
  characters: CharacterProfile[],
  currentScores: CandidateScore[]
): number {
  const activeChars = characters.filter((c) => {
    const score = currentScores.find((s) => s.characterId === c.id);
    return score && score.probability > 0.001;
  });

  if (activeChars.length <= 1) return 0;

  const buckets: Record<AnswerValue, number> = {
    yes: 0,
    probably: 0,
    unknown: 0,
    probably_not: 0,
    no: 0,
  };

  let charsWithData = 0;
  for (const char of activeChars) {
    const answer = char.answers.get(question.id);
    if (!answer) {
      buckets.unknown +=
        currentScores.find((s) => s.characterId === char.id)?.probability ?? 0;
      continue;
    }
    charsWithData++;
    const prob =
      currentScores.find((s) => s.characterId === char.id)?.probability ?? 0;
    buckets[answer.value] += prob;
  }

  const dataRatio = charsWithData / activeChars.length;
  if (dataRatio < 0.15) return -1;

  const total = Object.values(buckets).reduce((a, b) => a + b, 0);
  if (total <= 0) return -1;

  const probs = Object.values(buckets).map((b) => b / total);
  const questionEntropy = entropy(probs);

  const maxEntropy = Math.log2(5);
  const normalizedGain = questionEntropy / maxEntropy;

  return normalizedGain * question.reliability * dataRatio;
}

export function selectNextQuestion(
  questions: QuestionProfile[],
  characters: CharacterProfile[],
  currentScores: CandidateScore[],
  askedIds: string[]
): QuestionProfile | null {
  const available = questions.filter((q) => !askedIds.includes(q.id));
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

  return best;
}

export function shouldMakeGuess(
  scores: CandidateScore[],
  questionCount: number,
  rejectedIds: string[]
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

  const top = eligible[0];
  const second = eligible[1];
  const margin = second ? top.probability - second.probability : top.probability;

  if (questionCount >= ENGINE_CONFIG.MAX_QUESTIONS) {
    return {
      shouldGuess: true,
      characterId: top.characterId,
      confidence: top.probability,
      reason: "max_questions",
    };
  }

  if (questionCount < ENGINE_CONFIG.MIN_QUESTIONS_BEFORE_GUESS) {
    if (
      top.probability >= 0.95 &&
      margin >= ENGINE_CONFIG.GUESS_MARGIN_THRESHOLD
    ) {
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

  if (
    questionCount >= 18 &&
    top.probability >= 0.45 &&
    margin >= 0.08
  ) {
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
    askedIds
  );
  const guess = shouldMakeGuess(scores, truncated.length, rejectedIds);

  return {
    scores,
    truncatedAnswers: truncated,
    nextQuestion,
    guess,
  };
}

export function confidenceLabel(confidence: number): string {
  if (confidence >= 0.9) return "Very confident";
  if (confidence >= 0.75) return "Confident";
  if (confidence >= 0.6) return "Fairly sure";
  if (confidence >= 0.45) return "Taking a guess";
  return "Unsure";
}
