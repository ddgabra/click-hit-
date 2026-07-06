import { getRawSqlite } from "../src/lib/db/index";
import { SEED_CHARACTERS } from "./seed-data/characters";
import { SEED_QUESTIONS } from "./seed-data/questions";
import { generateCharacterQuestionRelations } from "./seed-data/index";

function validate() {
  const db = getRawSqlite();
  const issues: string[] = [];

  const chars = db
    .prepare("SELECT id, name FROM characters WHERE moderation_status = 'approved'")
    .all() as { id: string; name: string }[];

  const questions = db
    .prepare("SELECT id FROM questions WHERE moderation_status = 'approved'")
    .all() as { id: string }[];

  console.log(`Characters: ${chars.length}, Questions: ${questions.length}`);

  for (const char of chars) {
    const count = db
      .prepare(
        "SELECT COUNT(*) as c FROM character_questions WHERE character_id = ?"
      )
      .get(char.id) as { c: number };
    if (count.c < 10) {
      issues.push(`Character "${char.name}" has only ${count.c} question answers`);
    }
  }

  const normalized = new Map<string, string>();
  for (const q of SEED_QUESTIONS) {
    const norm = q.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
    if (normalized.has(norm)) {
      issues.push(`Duplicate question: "${q.text}" and "${normalized.get(norm)}"`);
    }
    normalized.set(norm, q.text);
  }

  const relations = generateCharacterQuestionRelations();
  const avgPerChar = relations.length / SEED_CHARACTERS.length;
  console.log(`Average relations per character: ${avgPerChar.toFixed(1)}`);

  if (issues.length === 0) {
    console.log("Validation passed with no issues.");
  } else {
    console.log(`Found ${issues.length} issues:`);
    issues.forEach((i) => console.log(`  - ${i}`));
  }

  db.close();
}

validate();
