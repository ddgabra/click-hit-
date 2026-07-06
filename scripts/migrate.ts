import { getRawSqlite } from "../src/lib/db/index";

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  email_verified INTEGER,
  display_name TEXT NOT NULL,
  password_hash TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  trust_score REAL NOT NULL DEFAULT 1,
  account_status TEXT NOT NULL DEFAULT 'active',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  session_token TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT
);

CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  alternate_names TEXT,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  is_real INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  image_attribution TEXT,
  popularity REAL NOT NULL DEFAULT 0.5,
  moderation_status TEXT NOT NULL DEFAULT 'approved',
  pack_id TEXT,
  created_by TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  normalized_text TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'any',
  question_type TEXT NOT NULL DEFAULT 'binary',
  moderation_status TEXT NOT NULL DEFAULT 'approved',
  reliability REAL NOT NULL DEFAULT 1,
  times_asked INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS character_questions (
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  expected_value TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 1,
  confirmation_count INTEGER NOT NULL DEFAULT 1,
  disagreement_count INTEGER NOT NULL DEFAULT 0,
  last_updated INTEGER NOT NULL,
  PRIMARY KEY (character_id, question_id)
);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  session_id TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'any',
  status TEXT NOT NULL DEFAULT 'active',
  pack_id TEXT,
  is_daily_challenge INTEGER NOT NULL DEFAULT 0,
  daily_date TEXT,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  question_count INTEGER NOT NULL DEFAULT 0,
  correct_character_id TEXT,
  final_result TEXT,
  duration_ms INTEGER
);

CREATE TABLE IF NOT EXISTS game_answers (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id),
  answer_value TEXT NOT NULL,
  answer_order INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS guesses (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  character_id TEXT NOT NULL REFERENCES characters(id),
  confidence REAL NOT NULL,
  accepted INTEGER,
  guess_order INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS character_submissions (
  id TEXT PRIMARY KEY,
  submitted_name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  questions_json TEXT NOT NULL,
  submitter_id TEXT,
  submitter_session_id TEXT,
  duplicate_match_id TEXT,
  moderation_status TEXT NOT NULL DEFAULT 'pending',
  moderator_notes TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS data_change_history (
  id TEXT PRIMARY KEY,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  field TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  source TEXT NOT NULL,
  approval_status TEXT NOT NULL DEFAULT 'pending',
  user_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_packs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  owner_id TEXT NOT NULL REFERENCES users(id),
  join_code TEXT NOT NULL UNIQUE,
  is_public INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pack_members (
  pack_id TEXT NOT NULL REFERENCES custom_packs(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (pack_id, user_id)
);

CREATE TABLE IF NOT EXISTS user_stats (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  games_played INTEGER NOT NULL DEFAULT 0,
  successful_guesses INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  fastest_guess INTEGER,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_played_date TEXT,
  daily_streak INTEGER NOT NULL DEFAULT 0,
  achievements_json TEXT NOT NULL DEFAULT '[]',
  categories_played_json TEXT NOT NULL DEFAULT '[]',
  failed_characters_json TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS daily_challenges (
  date TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES characters(id),
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_challenge_results (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  user_id TEXT,
  session_id TEXT NOT NULL,
  game_id TEXT NOT NULL REFERENCES games(id),
  questions_used INTEGER NOT NULL,
  completed_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS users_email_idx ON users(email);
CREATE INDEX IF NOT EXISTS characters_slug_idx ON characters(slug);
CREATE INDEX IF NOT EXISTS characters_category_idx ON characters(category);
CREATE INDEX IF NOT EXISTS characters_status_idx ON characters(moderation_status);
CREATE INDEX IF NOT EXISTS questions_normalized_idx ON questions(normalized_text);
CREATE INDEX IF NOT EXISTS questions_category_idx ON questions(category);
CREATE INDEX IF NOT EXISTS cq_question_idx ON character_questions(question_id);
CREATE INDEX IF NOT EXISTS games_user_idx ON games(user_id);
CREATE INDEX IF NOT EXISTS games_session_idx ON games(session_id);
CREATE INDEX IF NOT EXISTS games_status_idx ON games(status);
CREATE INDEX IF NOT EXISTS ga_game_idx ON game_answers(game_id);
CREATE INDEX IF NOT EXISTS ga_game_order_idx ON game_answers(game_id, answer_order);
CREATE INDEX IF NOT EXISTS dcr_date_idx ON daily_challenge_results(date);
`;

function migrate() {
  const db = getRawSqlite();
  db.exec(MIGRATION_SQL);
  console.log("Database migration completed.");
  db.close();
}

migrate();
