import {
  sqliteTable,
  text,
  integer,
  real,
  primaryKey,
  index,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    emailVerified: integer("email_verified", { mode: "timestamp" }),
    displayName: text("display_name").notNull(),
    passwordHash: text("password_hash"),
    avatarUrl: text("avatar_url"),
    role: text("role", { enum: ["user", "moderator", "admin"] })
      .notNull()
      .default("user"),
    trustScore: real("trust_score").notNull().default(1),
    accountStatus: text("account_status", {
      enum: ["active", "suspended", "deleted"],
    })
      .notNull()
      .default("active"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("users_email_idx").on(t.email)]
);

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  sessionToken: text("session_token").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
});

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});

export const verificationTokens = sqliteTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull().unique(),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
});

export const characters = sqliteTable(
  "characters",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    alternateNames: text("alternate_names"),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    isReal: integer("is_real", { mode: "boolean" }).notNull().default(false),
    imageUrl: text("image_url"),
    imageAttribution: text("image_attribution"),
    popularity: real("popularity").notNull().default(0.5),
    moderationStatus: text("moderation_status", {
      enum: ["pending", "approved", "rejected", "archived"],
    })
      .notNull()
      .default("approved"),
    packId: text("pack_id"),
    createdBy: text("created_by"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index("characters_slug_idx").on(t.slug),
    index("characters_category_idx").on(t.category),
    index("characters_status_idx").on(t.moderationStatus),
  ]
);

export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    text: text("text").notNull(),
    normalizedText: text("normalized_text").notNull(),
    category: text("category").notNull().default("any"),
    questionType: text("question_type").notNull().default("binary"),
    moderationStatus: text("moderation_status", {
      enum: ["pending", "approved", "rejected", "archived"],
    })
      .notNull()
      .default("approved"),
    reliability: real("reliability").notNull().default(1),
    timesAsked: integer("times_asked").notNull().default(0),
    createdBy: text("created_by"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index("questions_normalized_idx").on(t.normalizedText),
    index("questions_category_idx").on(t.category),
  ]
);

export const characterQuestions = sqliteTable(
  "character_questions",
  {
    characterId: text("character_id")
      .notNull()
      .references(() => characters.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    expectedValue: text("expected_value").notNull(),
    confidence: real("confidence").notNull().default(1),
    confirmationCount: integer("confirmation_count").notNull().default(1),
    disagreementCount: integer("disagreement_count").notNull().default(0),
    lastUpdated: integer("last_updated", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.characterId, t.questionId] }),
    index("cq_question_idx").on(t.questionId),
  ]
);

export const games = sqliteTable(
  "games",
  {
    id: text("id").primaryKey(),
    userId: text("user_id"),
    sessionId: text("session_id").notNull(),
    category: text("category").notNull().default("any"),
    status: text("status").notNull().default("active"),
    packId: text("pack_id"),
    isDailyChallenge: integer("is_daily_challenge", { mode: "boolean" })
      .notNull()
      .default(false),
    dailyDate: text("daily_date"),
    startedAt: integer("started_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    questionCount: integer("question_count").notNull().default(0),
    correctCharacterId: text("correct_character_id"),
    finalResult: text("final_result"),
    durationMs: integer("duration_ms"),
  },
  (t) => [
    index("games_user_idx").on(t.userId),
    index("games_session_idx").on(t.sessionId),
    index("games_status_idx").on(t.status),
  ]
);

export const gameAnswers = sqliteTable(
  "game_answers",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id),
    answerValue: text("answer_value").notNull(),
    answerOrder: integer("answer_order").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index("ga_game_idx").on(t.gameId),
    index("ga_game_order_idx").on(t.gameId, t.answerOrder),
  ]
);

export const guesses = sqliteTable("guesses", {
  id: text("id").primaryKey(),
  gameId: text("game_id")
    .notNull()
    .references(() => games.id, { onDelete: "cascade" }),
  characterId: text("character_id")
    .notNull()
    .references(() => characters.id),
  confidence: real("confidence").notNull(),
  accepted: integer("accepted", { mode: "boolean" }),
  guessOrder: integer("guess_order").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const characterSubmissions = sqliteTable("character_submissions", {
  id: text("id").primaryKey(),
  submittedName: text("submitted_name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  questionsJson: text("questions_json").notNull(),
  submitterId: text("submitter_id"),
  submitterSessionId: text("submitter_session_id"),
  duplicateMatchId: text("duplicate_match_id"),
  moderationStatus: text("moderation_status", {
    enum: ["pending", "approved", "rejected"],
  })
    .notNull()
    .default("pending"),
  moderatorNotes: text("moderator_notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const dataChangeHistory = sqliteTable("data_change_history", {
  id: text("id").primaryKey(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  field: text("field").notNull(),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  source: text("source").notNull(),
  approvalStatus: text("approval_status").notNull().default("pending"),
  userId: text("user_id"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const customPacks = sqliteTable("custom_packs", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  ownerId: text("owner_id")
    .notNull()
    .references(() => users.id),
  joinCode: text("join_code").notNull().unique(),
  isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const packMembers = sqliteTable(
  "pack_members",
  {
    packId: text("pack_id")
      .notNull()
      .references(() => customPacks.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["member", "admin"] })
      .notNull()
      .default("member"),
    joinedAt: integer("joined_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.packId, t.userId] })]
);

export const userStats = sqliteTable("user_stats", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  gamesPlayed: integer("games_played").notNull().default(0),
  successfulGuesses: integer("successful_guesses").notNull().default(0),
  totalQuestions: integer("total_questions").notNull().default(0),
  fastestGuess: integer("fastest_guess"),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPlayedDate: text("last_played_date"),
  dailyStreak: integer("daily_streak").notNull().default(0),
  achievementsJson: text("achievements_json").notNull().default("[]"),
  categoriesPlayedJson: text("categories_played_json").notNull().default("[]"),
  failedCharactersJson: text("failed_characters_json").notNull().default("[]"),
});

export const dailyChallenges = sqliteTable("daily_challenges", {
  date: text("date").primaryKey(),
  characterId: text("character_id")
    .notNull()
    .references(() => characters.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const dailyChallengeResults = sqliteTable(
  "daily_challenge_results",
  {
    id: text("id").primaryKey(),
    date: text("date").notNull(),
    userId: text("user_id"),
    sessionId: text("session_id").notNull(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id),
    questionsUsed: integer("questions_used").notNull(),
    completedAt: integer("completed_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index("dcr_date_idx").on(t.date)]
);

export const reports = sqliteTable("reports", {
  id: text("id").primaryKey(),
  reporterId: text("reporter_id"),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  reason: text("reason").notNull(),
  details: text("details"),
  status: text("status").notNull().default("pending"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
