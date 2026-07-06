# Arcanum — The Mind Oracle

An original, fully offline character-guessing game. Think of any character, answer Yes or No questions, and watch **Lumen** — a crystalline mind oracle — divine who hides in your thoughts.

## Features

- **Fully offline** — no database, backend, accounts, or API keys
- **Binary Yes/No gameplay** — every question and answer is strictly true or false
- **Real inference engine** — information-gain question selection, probabilistic scoring, adaptive guess timing
- **155 characters** across movies, TV, games, music, sports, history, and more
- **119 original questions** with logical dependency rules
- **Complete game flow** — category selection, think screen, questioning, guessing, victory, and defeat
- **Local persistence** — resume games, track personal stats, export character suggestions
- **Accessibility** — keyboard shortcuts, screen reader support, reduced motion
- **Light/dark themes** with procedural sound effects
- **Static deploy** — builds to plain HTML/CSS/JS via `output: "export"`

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start   # serves the out/ folder
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Generate data + static export to `out/` |
| `npm run start` | Serve static build |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |
| `npm run data:generate` | Regenerate bundled character/question data |
| `npm run data:validate` | Validate data integrity |
| `npm run simulate` | Run algorithm simulation |

## How to Play

1. Press **Play** on the home screen
2. Optionally choose a character category
3. Think of one character and press **I'm Ready**
4. Answer each question with **Yes** or **No**
5. Lumen narrows the field and makes a guess when confident
6. Confirm or deny the guess — up to 3 guesses per game

### Keyboard shortcuts

| Key | Action |
|-----|--------|
| Y or → | Yes |
| N or ← | No |
| Backspace | Previous question |
| Escape | Pause menu |

## Project Structure

```
src/
  app/              # Pages (landing, play, game, how-to-play, credits)
  components/       # UI, mascot (Lumen), game screens
  data/             # Bundled characters, questions, categories (generated)
  lib/
    inference/      # Binary guessing engine
    game/           # Client-side game state
    storage/        # LocalStorage preferences and stats
  types/            # Shared TypeScript types
scripts/
  seed-data/        # Source character/question definitions
  generate-data.ts  # Builds src/data/ from seed definitions
  validate.ts       # Data integrity checks
  simulate.ts       # Algorithm evaluation
tests/              # Unit and e2e tests
```

## Adding Characters

1. Edit `scripts/seed-data/characters.ts` and tag mappings in `scripts/generate-data.ts`
2. Run `npm run data:generate`
3. Run `npm run data:validate`

Players can optionally export a JSON suggestion file from the defeat screen for local reference.

## Privacy

All data stays on your device. See the in-app Privacy page or `/privacy`.

## License

Original work. Character names refer to publicly known figures for gameplay purposes.
