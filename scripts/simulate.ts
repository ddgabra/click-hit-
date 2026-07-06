import { CHARACTERS, QUESTIONS, QUESTION_DEPENDENCIES } from "../src/data";
import {
  scoreAllCandidates,
  selectNextQuestion,
  shouldMakeGuess,
} from "../src/lib/inference/engine";
import { CharacterProfile, GameAnswer } from "../src/types";

interface SimResult {
  characterId: string;
  characterName: string;
  success: boolean;
  questionsAsked: number;
  guessedCharacterId: string | null;
  guessedCharacterName: string | null;
}

function toProfiles(): CharacterProfile[] {
  return CHARACTERS.map((c) => ({
    ...c,
    popularityWeight: c.popularityWeight ?? 0.5,
  }));
}

function simulateGame(
  target: CharacterProfile,
  allCharacters: CharacterProfile[]
): SimResult {
  const allQuestions = QUESTIONS.map((q) => ({
    ...q,
    priority: q.priority ?? 0,
    tags: q.tags ?? [],
  }));

  const answers: GameAnswer[] = [];
  const rejectedIds: string[] = [];
  let guessCount = 0;
  let order = 0;

  while (order < 30) {
    const scores = scoreAllCandidates(allCharacters, answers, rejectedIds);
    const askedIds = answers.map((a) => a.questionId);
    const guess = shouldMakeGuess(scores, answers.length, rejectedIds, guessCount);

    if (guess.shouldGuess && guess.characterId) {
      const success = guess.characterId === target.id;
      const guessed = allCharacters.find((c) => c.id === guess.characterId);
      if (success) {
        return {
          characterId: target.id,
          characterName: target.name,
          success: true,
          questionsAsked: answers.length,
          guessedCharacterId: guess.characterId,
          guessedCharacterName: guessed?.name ?? null,
        };
      }
      rejectedIds.push(guess.characterId);
      guessCount++;
      if (guessCount >= 3) break;
      continue;
    }

    if (guess.reason === "max_guesses") break;

    const nextQ = selectNextQuestion(
      allQuestions,
      allCharacters,
      scores,
      askedIds,
      answers,
      QUESTION_DEPENDENCIES
    );
    if (!nextQ) break;

    const charAnswer = target.answers[nextQ.id];
    if (charAnswer === undefined) break;

    answers.push({ questionId: nextQ.id, answer: charAnswer, order });
    order++;
  }

  const finalScores = scoreAllCandidates(allCharacters, answers, rejectedIds);
  const top = finalScores.find((s) => !rejectedIds.includes(s.characterId));
  const guessed = allCharacters.find((c) => c.id === top?.characterId);

  return {
    characterId: target.id,
    characterName: target.name,
    success: top?.characterId === target.id,
    questionsAsked: answers.length,
    guessedCharacterId: top?.characterId ?? null,
    guessedCharacterName: guessed?.name ?? null,
  };
}

function main() {
  const sampleSize = parseInt(process.argv[2] || "50", 10);
  const characters = toProfiles();

  console.log("=== Arcanum Simulation Report ===\n");
  console.log(`Characters: ${characters.length}`);
  console.log(`Questions: ${QUESTIONS.length}`);
  console.log(`Sample size: ${sampleSize}\n`);

  const shuffled = [...characters].sort(() => Math.random() - 0.5);
  const sample = shuffled.slice(0, Math.min(sampleSize, shuffled.length));

  const results = sample.map((char) => simulateGame(char, characters));
  const successes = results.filter((r) => r.success);
  const successRate = (successes.length / results.length) * 100;
  const avgQuestions =
    successes.reduce((s, r) => s + r.questionsAsked, 0) / (successes.length || 1);

  console.log(`Success rate: ${successRate.toFixed(1)}% (${successes.length}/${results.length})`);
  console.log(`Average questions (successful): ${avgQuestions.toFixed(1)}`);

  const failures = results.filter((r) => !r.success);
  if (failures.length > 0) {
    console.log(`\nFailed guesses (${failures.length}):`);
    for (const f of failures.slice(0, 10)) {
      console.log(`  ${f.characterName} -> guessed ${f.guessedCharacterName} (${f.questionsAsked} q)`);
    }
  }
}

main();
