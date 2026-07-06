import { getDb, schema } from "../src/lib/db/index";
import { eq, and } from "drizzle-orm";
import {
  scoreAllCandidates,
  selectNextQuestion,
  shouldMakeGuess,
} from "../src/lib/inference/engine";
import {
  AnswerValue,
  CharacterProfile,
  GameAnswer,
  QuestionProfile,
} from "../src/types";

interface SimResult {
  characterId: string;
  characterName: string;
  success: boolean;
  questionsAsked: number;
  guessedCharacterId: string | null;
  guessedCharacterName: string | null;
}

async function loadData(): Promise<{
  characters: CharacterProfile[];
  questions: QuestionProfile[];
}> {
  const db = getDb();

  const chars = await db
    .select()
    .from(schema.characters)
    .where(eq(schema.characters.moderationStatus, "approved"));

  const questions = await db
    .select()
    .from(schema.questions)
    .where(eq(schema.questions.moderationStatus, "approved"));

  const allCQ = await db.select().from(schema.characterQuestions);

  const characters: CharacterProfile[] = chars.map((c) => {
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

function simulateGame(
  target: CharacterProfile,
  allCharacters: CharacterProfile[],
  allQuestions: QuestionProfile[]
): SimResult {
  const answers: GameAnswer[] = [];
  const rejectedIds: string[] = [];
  let order = 0;

  while (order < 30) {
    const scores = scoreAllCandidates(allCharacters, answers, rejectedIds);
    const askedIds = answers.map((a) => a.questionId);
    const guess = shouldMakeGuess(scores, answers.length, rejectedIds);

    if (guess.shouldGuess && guess.characterId) {
      const success = guess.characterId === target.id;
      const guessed = allCharacters.find((c) => c.id === guess.characterId);
      return {
        characterId: target.id,
        characterName: target.name,
        success,
        questionsAsked: answers.length,
        guessedCharacterId: guess.characterId,
        guessedCharacterName: guessed?.name ?? null,
      };
    }

    const nextQ = selectNextQuestion(
      allQuestions,
      allCharacters,
      scores,
      askedIds
    );
    if (!nextQ) break;

    const charAnswer = target.answers.get(nextQ.id);
    const value: AnswerValue = charAnswer?.value ?? "unknown";

    answers.push({ questionId: nextQ.id, value, order });
    order++;
  }

  const finalScores = scoreAllCandidates(allCharacters, answers, rejectedIds);
  const top = finalScores[0];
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

async function main() {
  const sampleSize = parseInt(process.argv[2] || "50", 10);
  const { characters, questions } = await loadData();

  console.log("=== Arcanum Simulation Report ===\n");
  console.log(`Characters: ${characters.length}`);
  console.log(`Questions: ${questions.length}`);
  console.log(`Sample size: ${sampleSize}\n`);

  const shuffled = [...characters].sort(() => Math.random() - 0.5);
  const sample = shuffled.slice(0, Math.min(sampleSize, shuffled.length));

  const results: SimResult[] = [];
  for (const char of sample) {
    results.push(simulateGame(char, characters, questions));
  }

  const successes = results.filter((r) => r.success);
  const successRate = (successes.length / results.length) * 100;
  const avgQuestions =
    successes.reduce((s, r) => s + r.questionsAsked, 0) /
    (successes.length || 1);

  console.log(`Success rate: ${successRate.toFixed(1)}% (${successes.length}/${results.length})`);
  console.log(`Average questions (successful): ${avgQuestions.toFixed(1)}`);

  const failures = results.filter((r) => !r.success);
  if (failures.length > 0) {
    console.log(`\nFailed guesses (${failures.length}):`);
    for (const f of failures.slice(0, 10)) {
      console.log(
        `  ${f.characterName} -> guessed ${f.guessedCharacterName} (${f.questionsAsked} q)`
      );
    }
  }

  const questionCounts = new Map<string, number>();
  for (const char of characters) {
    questionCounts.set(char.id, char.answers.size);
  }
  const weak = [...questionCounts.entries()]
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5);
  console.log("\nWeakest character profiles (fewest answers):");
  for (const [id, count] of weak) {
    const name = characters.find((c) => c.id === id)?.name;
    console.log(`  ${name}: ${count} answers`);
  }
}

main().catch(console.error);
