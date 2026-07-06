import { getRawSqlite } from "../src/lib/db/index";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import {
  SEED_CHARACTERS,
  SEED_QUESTIONS,
  generateCharacterQuestionRelations,
} from "./seed-data/index";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function seed() {
  const db = getRawSqlite();
  const now = Date.now();

  const charCount = db
    .prepare("SELECT COUNT(*) as c FROM characters")
    .get() as { c: number };

  if (charCount.c > 0) {
    console.log("Database already seeded. Skipping.");
    db.close();
    return;
  }

  console.log("Seeding database...");

  const insertQuestion = db.prepare(`
    INSERT INTO questions (id, text, normalized_text, category, question_type, moderation_status, reliability, times_asked, created_at)
    VALUES (?, ?, ?, ?, 'binary', 'approved', 1, 0, ?)
  `);

  for (const q of SEED_QUESTIONS) {
    insertQuestion.run(q.id, q.text, normalizeQuestion(q.text), q.category, now);
  }
  console.log(`Inserted ${SEED_QUESTIONS.length} questions`);

  const insertCharacter = db.prepare(`
    INSERT INTO characters (id, name, slug, description, category, is_real, popularity, moderation_status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?)
  `);

  const seenSlugs = new Set<string>();
  for (const c of SEED_CHARACTERS) {
    let slug = slugify(c.name);
    if (seenSlugs.has(slug)) {
      slug = `${slug}-${c.id}`;
    }
    seenSlugs.add(slug);
    insertCharacter.run(
      c.id,
      c.name,
      slug,
      c.description,
      c.category,
      c.isReal ? 1 : 0,
      c.popularity,
      now,
      now
    );
  }
  console.log(`Inserted ${SEED_CHARACTERS.length} characters`);

  const relations = generateCharacterQuestionRelations();
  const insertCQ = db.prepare(`
    INSERT INTO character_questions (character_id, question_id, expected_value, confidence, confirmation_count, disagreement_count, last_updated)
    VALUES (?, ?, ?, ?, 1, 0, ?)
  `);

  const insertMany = db.transaction(() => {
    for (const r of relations) {
      insertCQ.run(
        r.characterId,
        r.questionId,
        r.expectedValue,
        r.confidence,
        now
      );
    }
  });
  insertMany();
  console.log(`Inserted ${relations.length} character-question relations`);

  const adminEmail = process.env.ADMIN_EMAIL || "admin@arcanum.local";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";
  const adminId = nanoid();

  db.prepare(`
    INSERT INTO users (id, email, display_name, password_hash, role, trust_score, account_status, created_at)
    VALUES (?, ?, 'Arcanum Admin', ?, 'admin', 10, 'active', ?)
  `).run(adminId, adminEmail, bcrypt.hashSync(adminPassword, 10), now);

  db.prepare(`
    INSERT INTO user_stats (user_id) VALUES (?)
  `).run(adminId);

  console.log(`Created admin user: ${adminEmail}`);

  const today = new Date().toISOString().split("T")[0];
  const dailyChar =
    SEED_CHARACTERS[Math.floor(SEED_CHARACTERS.length / 2)];
  db.prepare(`
    INSERT INTO daily_challenges (date, character_id, created_at) VALUES (?, ?, ?)
  `).run(today, dailyChar.id, now);

  console.log(`Created daily challenge for ${today}: ${dailyChar.name}`);
  console.log("Seed completed successfully.");
  db.close();
}

seed();
