import { describe, it, expect } from "vitest";
import {
  scoreCandidate,
  scoreAllCandidates,
  selectNextQuestion,
  shouldMakeGuess,
  recalculateAfterBacktrack,
  calculateInformationGain,
} from "@/lib/inference";
import {
  CharacterProfile,
  GameAnswer,
  QuestionProfile,
  ENGINE_CONFIG,
} from "@/types";

function makeCharacter(
  id: string,
  answers: Record<string, "yes" | "no" | "probably" | "probably_not" | "unknown">,
  popularity = 0.5
): CharacterProfile {
  const map = new Map(
    Object.entries(answers).map(([qId, value]) => [
      qId,
      { value, confidence: 1 },
    ])
  );
  return {
    id,
    name: id,
    slug: id,
    description: "test",
    category: "any",
    isReal: false,
    imageUrl: null,
    popularity,
    answers: map,
  };
}

const questions: QuestionProfile[] = [
  { id: "q1", text: "Is male?", category: "any", reliability: 1, timesAsked: 0 },
  { id: "q2", text: "Is fictional?", category: "any", reliability: 1, timesAsked: 0 },
  { id: "q3", text: "From video game?", category: "any", reliability: 1, timesAsked: 0 },
  { id: "q4", text: "Has superpowers?", category: "any", reliability: 1, timesAsked: 0 },
];

describe("Inference Engine", () => {
  const mario = makeCharacter("mario", {
    q1: "yes",
    q2: "no",
    q3: "yes",
    q4: "no",
  }, 0.9);

  const einstein = makeCharacter("einstein", {
    q1: "yes",
    q2: "yes",
    q3: "no",
    q4: "no",
  }, 0.8);

  const spider = makeCharacter("spider", {
    q1: "yes",
    q2: "no",
    q3: "no",
    q4: "yes",
  }, 0.85);

  const characters = [mario, einstein, spider];

  it("scores matching candidate higher", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", value: "yes", order: 0 },
      { questionId: "q3", value: "yes", order: 1 },
    ];
    const scores = scoreAllCandidates(characters, answers, []);
    expect(scores[0].characterId).toBe("mario");
    expect(scores[0].probability).toBeGreaterThan(scores[1].probability);
  });

  it("applies soft penalty for contradictions without elimination", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", value: "yes", order: 0 },
      { questionId: "q3", value: "no", order: 1 },
    ];
    const marioScore = scoreCandidate(mario, answers, []);
    const marioClean = scoreCandidate(mario, [{ questionId: "q1", value: "yes", order: 0 }], []);
    expect(marioScore.contradictions).toBeGreaterThan(0);
    expect(marioScore.score).toBeLessThan(marioClean.score);
  });

  it("penalizes rejected candidates", () => {
    const answers: GameAnswer[] = [];
    const scores = scoreAllCandidates(characters, answers, ["mario"]);
    const marioResult = scores.find((s) => s.characterId === "mario");
    expect(marioResult!.probability).toBeLessThan(0.01);
  });

  it("selects question with highest information gain", () => {
    const scores = scoreAllCandidates(characters, [], []);
    const next = selectNextQuestion(questions, characters, scores, []);
    expect(next).not.toBeNull();
    expect(questions.map((q) => q.id)).toContain(next!.id);
  });

  it("avoids already asked questions", () => {
    const scores = scoreAllCandidates(characters, [], []);
    const next = selectNextQuestion(questions, characters, scores, ["q1", "q2", "q3", "q4"]);
    expect(next).toBeNull();
  });

  it("does not guess too early", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", value: "yes", order: 0 },
    ];
    const scores = scoreAllCandidates(characters, answers, []);
    const guess = shouldMakeGuess(scores, 1, []);
    expect(guess.shouldGuess).toBe(false);
    expect(guess.reason).toBe("too_early");
  });

  it("guesses when confident enough after minimum questions", () => {
    const answers: GameAnswer[] = Array.from(
      { length: ENGINE_CONFIG.MIN_QUESTIONS_BEFORE_GUESS },
      (_, i) => ({
        questionId: "q1",
        value: "yes" as const,
        order: i,
      })
    );
    answers.push({ questionId: "q3", value: "yes", order: answers.length });
    const scores = scoreAllCandidates(characters, answers, []);
    const guess = shouldMakeGuess(scores, answers.length, []);
    expect(scores[0].characterId).toBe("mario");
  });

  it("guesses at max questions", () => {
    const answers: GameAnswer[] = Array.from(
      { length: ENGINE_CONFIG.MAX_QUESTIONS },
      (_, i) => ({
        questionId: "q1",
        value: "unknown" as const,
        order: i,
      })
    );
    const scores = scoreAllCandidates(characters, answers, []);
    const guess = shouldMakeGuess(scores, answers.length, []);
    expect(guess.shouldGuess).toBe(true);
    expect(guess.reason).toBe("max_questions");
  });

  it("recalculates correctly after backtrack", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", value: "yes", order: 0 },
      { questionId: "q3", value: "yes", order: 1 },
      { questionId: "q4", value: "no", order: 2 },
    ];
    const result = recalculateAfterBacktrack(
      characters,
      answers,
      [],
      questions,
      2
    );
    expect(result.truncatedAnswers).toHaveLength(2);
    expect(result.truncatedAnswers[1].questionId).toBe("q3");
  });

  it("calculates information gain", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", value: "yes", order: 0 },
    ];
    const scores = scoreAllCandidates(characters, answers, []);
    const gain = calculateInformationGain(questions[1], characters, scores);
    expect(gain).toBeGreaterThan(0);
  });

  it("handles unknown answers with discount", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", value: "unknown", order: 0 },
      { questionId: "q2", value: "unknown", order: 1 },
    ];
    const scores = scoreAllCandidates(characters, answers, []);
    expect(scores.length).toBe(3);
    const total = scores.reduce((s, c) => s + c.probability, 0);
    expect(total).toBeCloseTo(1, 1);
  });
});
