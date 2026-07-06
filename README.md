# Arcanum — The Mind Oracle

An original character-guessing game where players think of any character and a crystalline oracle named **Lumen** attempts to identify them through intelligent questioning.

Think of a character. Answer questions. Watch the oracle divine your thoughts.

## Features

- **Real inference engine** — dynamic question selection via information gain, probabilistic candidate scoring, and adaptive guess thresholds
- **155 starter characters** across movies, TV, games, music, sports, history, and more
- **120 original questions** from broad to specific
- **Guest play** — no account required
- **User accounts** — statistics, achievements, game history
- **Daily challenge** — same character for all players each day
- **Teach the oracle** — submit missing characters with moderation workflow
- **Admin dashboard** — review submissions, view metrics
- **Accessibility** — keyboard shortcuts, screen reader support, reduced motion
- **Light/dark themes** with optional sound effects
- **Mobile-first** responsive design

## Tech Stack

- **Next.js 15** (App Router) + TypeScript + React 19
- **Tailwind CSS** for styling
- **SQLite** + **Drizzle ORM** + **better-sqlite3** for the database
- **NextAuth.js** for authentication
- **Vitest** for unit tests
- **Playwright** for end-to-end tests

## Quick Start

```bash
# Install dependencies (runs migrations automatically)
npm install

# Seed the database
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Default Admin Account

After seeding:
- **Email:** `admin@arcanum.local`
- **Password:** `admin123456`

Change these via environment variables before seeding in production.

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database path | `./data/arcanum.db` |
| `NEXTAUTH_URL` | App URL for auth | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Auth encryption secret | (required in production) |
| `ADMIN_EMAIL` | Bootstrap admin email | `admin@arcanum.local` |
| `ADMIN_PASSWORD` | Bootstrap admin password | `change-me-in-production` |
| `RATE_LIMIT_PER_MINUTE` | API rate limit | `60` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run test` | Unit tests |
| `npm run test:e2e` | End-to-end tests |
| `npm run simulate` | Run algorithm simulation |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed starter data |
| `npm run db:reset` | Delete database file |
| `npm run db:validate` | Validate data integrity |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

### Simulation

```bash
npm run simulate 50   # Test 50 random characters
```

## How the Guessing Algorithm Works

1. **Candidate scoring** — Each character is scored against player answers using weighted distance (Yes=+2, Probably=+1, Unknown=0, Probably not=-1, No=-2). Contradictions apply soft penalties rather than elimination.

2. **Question selection** — The next question is chosen by maximizing expected information gain (entropy reduction), weighted by question reliability and data coverage.

3. **Guess thresholds** — The oracle waits at least 6 questions before guessing. It guesses when the top candidate exceeds ~58% probability with sufficient margin over the runner-up, or when the question limit (25) is reached.

4. **Learning** — Player submissions are held for moderation. Approved characters and questions are added to the database with lower initial confidence.

## Database Schema

Key tables: `users`, `characters`, `questions`, `character_questions`, `games`, `game_answers`, `guesses`, `character_submissions`, `user_stats`, `daily_challenges`, `custom_packs`, `reports`, `data_change_history`.

Migrations are in `scripts/migrate.ts`. Schema definitions are in `src/lib/db/schema.ts`.

## Deployment

### Vercel

1. Push to GitHub and import in Vercel
2. Set environment variables
3. Note: SQLite works for single-instance deployments. For serverless, consider Turso (libSQL) or PostgreSQL.

### Docker / VPS

```bash
npm run build
npm run db:migrate
npm run db:seed
npm run start
```

Health check endpoint: `GET /api/health`

## Adding Characters

1. **Admin dashboard** — Approve player submissions at `/admin`
2. **Seed data** — Edit `scripts/seed-data/characters.ts` and add tags in `scripts/seed-data/index.ts`
3. **Re-seed** — `npm run db:reset && npm run db:migrate && npm run db:seed`

## Known Limitations

- SQLite is not ideal for multi-instance serverless deployments
- Similar characters (e.g., musicians in the same genre) can be confused
- Simulation success rate is ~48% on a random 50-character sample; well-tagged characters perform better
- Custom character packs have schema support but minimal UI
- Magic-link authentication is not yet implemented (email/password only)
- Character images are not included in the starter dataset

## Project Structure

```
src/
  app/           # Next.js pages and API routes
  components/    # UI components, mascot, providers
  features/      # (reserved for feature modules)
  lib/
    inference/   # Guessing engine (scoring, question selection)
    db/          # Database schema and connection
    game/        # Game service layer
    auth/        # Authentication
    validation/  # Zod schemas
  types/         # Shared TypeScript types
scripts/
  seed-data/     # Starter characters and questions
  migrate.ts     # Database migration
  seed.ts        # Data seeding
  simulate.ts    # Algorithm evaluation
tests/           # Unit and e2e tests
```

## License

Original work. Character names refer to publicly known figures for gameplay purposes.
