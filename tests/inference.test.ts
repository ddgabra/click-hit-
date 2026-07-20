import { describe, it, expect } from "vitest";
import {
  scoreCandidate,
  scoreAllCandidates,
  selectNextQuestion,
  shouldMakeGuess,
  recalculateAfterBacktrack,
  calculateInformationGain,
  isQuestionEligible,
} from "@/lib/inference/engine";
import {
  CharacterProfile,
  GameAnswer,
  QuestionProfile,
  ENGINE_CONFIG,
} from "@/types";

function makeCharacter(
  id: string,
  answers: Record<string, boolean>,
  popularityWeight = 0.5
): CharacterProfile {
  return {
    id,
    name: id,
    description: "test character",
    categoryIds: ["any"],
    answers,
    popularityWeight,
  };
}

const questions: QuestionProfile[] = [
  { id: "q1", text: "Is male?", priority: 0, tags: [] },
  { id: "q2", text: "Is fictional?", priority: 0, tags: [] },
  { id: "q3", text: "From video game?", priority: 0, tags: [] },
  { id: "q4", text: "Has superpowers?", priority: 0, tags: [] },
];

describe("Binary Inference Engine", () => {
  const mario = makeCharacter("mario", { q1: true, q2: false, q3: true, q4: false }, 0.9);
  const einstein = makeCharacter("einstein", { q1: true, q2: true, q3: false, q4: false }, 0.8);
  const spider = makeCharacter("spider", { q1: true, q2: false, q3: false, q4: true }, 0.85);
  const characters = [mario, einstein, spider];

  it("scores matching candidate higher", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", answer: true, order: 0 },
      { questionId: "q3", answer: true, order: 1 },
    ];
    const scores = scoreAllCandidates(characters, answers, []);
    expect(scores[0].characterId).toBe("mario");
    expect(scores[0].probability).toBeGreaterThan(scores[1].probability);
  });

  it("applies penalty for contradictions without elimination", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", answer: true, order: 0 },
      { questionId: "q3", answer: false, order: 1 },
    ];
    const marioScore = scoreCandidate(mario, answers, []);
    const marioClean = scoreCandidate(mario, [{ questionId: "q1", answer: true, order: 0 }], []);
    expect(marioScore.contradictions).toBeGreaterThan(0);
    expect(marioScore.score).toBeLessThan(marioClean.score);
  });

  it("penalizes rejected candidates", () => {
    const scores = scoreAllCandidates(characters, [], ["mario"]);
    const marioResult = scores.find((s) => s.characterId === "mario");
    expect(marioResult!.probability).toBe(0);
  });

  it("selects question with highest information gain", () => {
    const scores = scoreAllCandidates(characters, [], []);
    const next = selectNextQuestion(questions, characters, scores, [], [], []);
    expect(next).not.toBeNull();
    expect(questions.map((q) => q.id)).toContain(next!.id);
  });

  it("avoids already asked questions", () => {
    const scores = scoreAllCandidates(characters, [], []);
    const next = selectNextQuestion(questions, characters, scores, ["q1", "q2", "q3", "q4"], [], []);
    expect(next).toBeNull();
  });

  it("does not guess too early", () => {
    const answers: GameAnswer[] = [{ questionId: "q1", answer: true, order: 0 }];
    const scores = scoreAllCandidates(characters, answers, []);
    const guess = shouldMakeGuess(scores, 1, [], 0);
    expect(guess.shouldGuess).toBe(false);
    expect(guess.reason).toBe("too_early");
  });

  it("guesses at max questions", () => {
    const answers: GameAnswer[] = Array.from({ length: ENGINE_CONFIG.MAX_QUESTIONS }, (_, i) => ({
      questionId: "q1",
      answer: true,
      order: i,
    }));
    const scores = scoreAllCandidates(characters, answers, []);
    const guess = shouldMakeGuess(scores, answers.length, [], 0);
    expect(guess.shouldGuess).toBe(true);
    expect(guess.reason).toBe("max_questions");
  });

  it("recalculates correctly after backtrack", () => {
    const answers: GameAnswer[] = [
      { questionId: "q1", answer: true, order: 0 },
      { questionId: "q3", answer: true, order: 1 },
      { questionId: "q4", answer: false, order: 2 },
    ];
    const result = recalculateAfterBacktrack(characters, answers, [], questions, [], 2);
    expect(result.truncatedAnswers).toHaveLength(2);
    expect(result.truncatedAnswers[1].questionId).toBe("q3");
  });

  it("calculates information gain", () => {
    const answers: GameAnswer[] = [{ questionId: "q1", answer: true, order: 0 }];
    const scores = scoreAllCandidates(characters, answers, []);
    const gain = calculateInformationGain(questions[1], characters, scores);
    expect(gain).toBeGreaterThan(0);
  });

  it("enforces question dependencies", () => {
    const deps = [{ questionId: "q3", dependsOnQuestionId: "q2", requiredAnswer: false }];
    const answers: GameAnswer[] = [{ questionId: "q2", answer: true, order: 0 }];
    expect(isQuestionEligible("q3", answers, deps)).toBe(false);
    expect(isQuestionEligible("q3", [{ questionId: "q2", answer: false, order: 0 }], deps)).toBe(true);
  });
});
