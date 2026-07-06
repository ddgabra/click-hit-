/**
 * Generates bundled game data in src/data/ from seed definitions.
 * Run: npx tsx scripts/generate-data.ts
 */
import * as fs from "fs";
import * as path from "path";
import { SEED_CHARACTERS, SeedCharacter } from "./seed-data/characters";
import { SEED_QUESTIONS } from "./seed-data/questions";

type BoolAnswer = boolean;

const TAG_QUESTION_MAP: Record<string, Record<string, BoolAnswer>> = {
  q001: { real: true, fictional: false },
  q002: { alive: true, deceased: false, alive_fictional: true },
  q003: { human: true, creature: false, robot: false },
  q004: { male: true, female: false },
  q005: { female: true, male: false },
  q006: { musician: true, music: true },
  q007: { video_game: true, nintendo: true, pokemon: true, minecraft: true, zelda: true },
  q008: { supernatural: true, magic: true },
  q009: { athlete: true, soccer: true, basketball: true, tennis: true, boxing: true, olympic: true },
  q010: { animated: true, anime: true, ghibli: true },
  q011: { mask: true, disguise: true },
  q012: { royalty: true },
  q013: { movie: true },
  q014: { tv: true, streaming: true },
  q015: { villain: true },
  q016: { superhero: true },
  q017: { book: true },
  q018: { american: true },
  q019: { european: true },
  q020: { asian: true },
  q021: { scientist: true, inventor: true },
  q022: { political: true },
  q023: { comedy: true },
  q024: { marvel: true },
  q025: { dc: true },
  q026: { star_wars: true },
  q027: { harry_potter: true },
  q028: { disney: true },
  q029: { nintendo: true },
  q030: { musician: true },
  q031: { athlete: true },
  q032: { "20th_century": true },
  q033: { ancient: true },
  q034: { magic: true },
  q035: { sword: true },
  q036: { firearms: true },
  q037: { intelligent: true },
  q038: { strong: true },
  q039: { creature: true },
  q040: { robot: true },
  q041: { horror: true },
  q042: { fantasy: true },
  q043: { sci_fi: true },
  q044: { internet: true, youtube: true },
  q045: { ancient: true },
  q046: { red: true },
  q047: { cape: true },
  q048: { bald: true },
  q050: { anime: true },
  q051: { pixar: true },
  q052: { lotr: true },
  q053: { game_of_thrones: true },
  q054: { simpsons: true },
  q055: { spongebob: true },
  q056: { pokemon: true },
  q057: { minecraft: true },
  q059: { zelda: true },
  q060: { nintendo: true },
  q061: { detective: true },
  q062: { pirate: true },
  q063: { spy: true },
  q065: { mentor: true },
  q068: { rap: true },
  q069: { rock: true },
  q070: { pop: true },
  q071: { soccer: true },
  q072: { basketball: true },
  q073: { tennis: true },
  q074: { olympic: true },
  q075: { boxing: true },
  q076: { greek: true },
  q077: { norse: true },
  q078: { wizard: true },
  q080: { vampire: true },
  q083: { comic: true },
  q086: { talk_show: true },
  q089: { western: true },
  q090: { crime: true },
  q092: { streaming: true },
  q093: { "21st_century": true },
  q094: { glasses: true },
  q095: { beard: true },
  q098: { young: true },
  q099: { elderly: true },
  q100: { wealthy: true },
  q101: { fairy_tale: true },
  q102: { ghibli: true },
  q103: { dragon_ball: true },
  q104: { one_piece: true },
  q105: { naruto: true },
  q106: { james_bond: true },
  q107: { mcu: true },
  q108: { batman: true },
  q110: { superman: true },
  q111: { witcher: true },
  q112: { stranger_things: true },
  q113: { friends: true },
  q114: { the_office: true },
  q115: { breaking_bad: true },
  q117: { artist: true },
  q119: { greek: true },
  q120: { roman: true },
  q049: { comedy: true },
  q058: { fortnite: true },
  q064: { doctor: true },
  q066: { music: true },
  q067: { pop: true, music: true },
  q079: { fantasy: true, fairy_tale: true },
  q081: { horror: true, supernatural: true },
  q082: { dragon: true },
  q084: { music: true },
  q085: { talk_show: true },
  q087: { movie: true },
  q088: { movie: true, tv: true },
  q091: { comedy: true, tv: true },
  q096: { sci_fi: true },
  q097: { sci_fi: true },
  q116: { political: true, intelligent: true },
  q118: { book: true },
};

const FRANCHISE_QUESTIONS: Record<string, string[]> = {
  marvel: ["q024", "q107"],
  dc: ["q025"],
  star_wars: ["q026"],
  harry_potter: ["q027"],
  disney: ["q028"],
  nintendo: ["q029", "q060"],
  pokemon: ["q056"],
  minecraft: ["q057"],
  zelda: ["q059"],
  simpsons: ["q054"],
  spongebob: ["q055"],
  lotr: ["q052"],
  game_of_thrones: ["q053"],
  anime: ["q050"],
  pixar: ["q051"],
  ghibli: ["q102"],
  dragon_ball: ["q103"],
  one_piece: ["q104"],
  naruto: ["q105"],
  james_bond: ["q106"],
  batman: ["q108"],
  superman: ["q110"],
  witcher: ["q111"],
  stranger_things: ["q112"],
  friends: ["q113"],
  the_office: ["q114"],
  breaking_bad: ["q115"],
  mcu: ["q107"],
};

const CATEGORY_DEFAULTS: Array<{
  questionId: string;
  ifTag: string;
  elseValue: BoolAnswer;
}> = [
  { questionId: "q001", ifTag: "real", elseValue: false },
  { questionId: "q001", ifTag: "fictional", elseValue: true },
  { questionId: "q016", ifTag: "superhero", elseValue: false },
  { questionId: "q015", ifTag: "villain", elseValue: false },
  { questionId: "q007", ifTag: "video_game", elseValue: false },
  { questionId: "q010", ifTag: "animated", elseValue: false },
  { questionId: "q009", ifTag: "athlete", elseValue: false },
  { questionId: "q006", ifTag: "musician", elseValue: false },
  { questionId: "q021", ifTag: "scientist", elseValue: false },
  { questionId: "q004", ifTag: "male", elseValue: false },
  { questionId: "q005", ifTag: "female", elseValue: false },
];

function hasTag(character: SeedCharacter, tag: string): boolean {
  return character.tags.includes(tag);
}

function inferAnswer(
  character: SeedCharacter,
  questionId: string
): BoolAnswer {
  const mapping = TAG_QUESTION_MAP[questionId];
  if (mapping) {
    for (const tag of character.tags) {
      if (mapping[tag] !== undefined) return mapping[tag];
    }
  }

  for (const [franchise, questionIds] of Object.entries(FRANCHISE_QUESTIONS)) {
    if (questionIds.includes(questionId)) {
      return hasTag(character, franchise);
    }
  }

  for (const def of CATEGORY_DEFAULTS) {
    if (def.questionId === questionId) {
      return hasTag(character, def.ifTag) ? true : def.elseValue;
    }
  }

  if (questionId === "q002") {
    if (hasTag(character, "deceased")) return false;
    if (hasTag(character, "alive")) return true;
    if (hasTag(character, "alive_fictional")) return true;
    if (hasTag(character, "fictional")) return true;
    return false;
  }

  if (questionId === "q003") {
    if (hasTag(character, "creature") || hasTag(character, "robot")) return false;
    return true;
  }

  if (questionId === "q109") {
    return character.id === "c002";
  }

  if (questionId === "q064") {
    return character.id === "c119";
  }

  if (questionId === "q058") {
    return false;
  }

  return false;
}

function categoryIdsFor(character: SeedCharacter): string[] {
  const ids = new Set<string>(["any"]);
  if (!character.isReal || hasTag(character, "fictional")) ids.add("fictional");
  if (character.isReal) ids.add("real");

  const catMap: Record<string, string> = {
    movies_tv: "movies_tv",
    animated: "animated",
    video_games: "video_games",
    superheroes: "superheroes",
    musicians: "musicians",
    athletes: "athletes",
    historical: "historical",
    internet: "internet",
    scientists: "historical",
    fictional: "fictional",
    real: "real",
  };

  const mapped = catMap[character.category];
  if (mapped) ids.add(mapped);

  if (hasTag(character, "villain") || hasTag(character, "superhero")) {
    ids.add("superheroes");
  }
  if (hasTag(character, "movie") || hasTag(character, "tv") || hasTag(character, "streaming")) {
    ids.add("movies_tv");
  }
  if (hasTag(character, "animated") || hasTag(character, "anime")) {
    ids.add("animated");
  }
  if (hasTag(character, "video_game")) ids.add("video_games");
  if (hasTag(character, "musician")) ids.add("musicians");
  if (hasTag(character, "athlete")) ids.add("athletes");
  if (hasTag(character, "internet") || hasTag(character, "youtube")) ids.add("internet");
  if (hasTag(character, "historical") || hasTag(character, "scientist")) ids.add("historical");

  return [...ids];
}

function generate() {
  const characters = SEED_CHARACTERS.map((c) => {
    const answers: Record<string, boolean> = {};
    for (const q of SEED_QUESTIONS) {
      answers[q.id] = inferAnswer(c, q.id);
    }
    return {
      id: c.id,
      name: c.name,
      description: c.description,
      categoryIds: categoryIdsFor(c),
      popularityWeight: c.popularity,
      answers,
    };
  });

  const questions = SEED_QUESTIONS.map((q) => ({
    id: q.id,
    text: q.text,
    categoryIds: q.category === "any" ? undefined : [q.category],
    priority: 0,
    tags: [] as string[],
  })).filter((q) => {
    let yes = 0;
    let no = 0;
    for (const char of characters) {
      if (char.answers[q.id]) yes++;
      else no++;
    }
    return yes > 0 && no > 0;
  });

  const validQuestionIds = new Set(questions.map((q) => q.id));
  for (const char of characters) {
    for (const qId of Object.keys(char.answers)) {
      if (!validQuestionIds.has(qId)) delete char.answers[qId];
    }
  }

  const categories = [
    { id: "any", label: "Any character", description: "Anyone you can think of" },
    { id: "fictional", label: "Fictional characters", description: "From stories, games, and shows" },
    { id: "real", label: "Real people", description: "Living or historical figures" },
    { id: "movies_tv", label: "Movie & TV characters", description: "Film and television roles" },
    { id: "animated", label: "Animated characters", description: "Cartoons and animation" },
    { id: "video_games", label: "Video game characters", description: "Heroes and icons from games" },
    { id: "superheroes", label: "Superheroes & villains", description: "Comic book and cinematic icons" },
    { id: "musicians", label: "Musicians", description: "Singers, bands, and composers" },
    { id: "athletes", label: "Athletes", description: "Sports legends and champions" },
    { id: "historical", label: "Historical figures", description: "Leaders, scientists, and pioneers" },
    { id: "internet", label: "Internet personalities", description: "Creators and online stars" },
  ];

  const dependencies = [
    { questionId: "q002", dependsOnQuestionId: "q001", requiredAnswer: true },
    { questionId: "q007", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q010", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q013", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q014", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q015", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q016", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q017", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q034", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q041", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q042", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q043", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q050", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q056", dependsOnQuestionId: "q007", requiredAnswer: true },
    { questionId: "q057", dependsOnQuestionId: "q007", requiredAnswer: true },
    { questionId: "q059", dependsOnQuestionId: "q007", requiredAnswer: true },
    { questionId: "q060", dependsOnQuestionId: "q007", requiredAnswer: true },
    { questionId: "q024", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q025", dependsOnQuestionId: "q001", requiredAnswer: false },
    { questionId: "q107", dependsOnQuestionId: "q024", requiredAnswer: true },
    { questionId: "q108", dependsOnQuestionId: "q025", requiredAnswer: true },
    { questionId: "q110", dependsOnQuestionId: "q025", requiredAnswer: true },
    { questionId: "q045", dependsOnQuestionId: "q033", requiredAnswer: true },
    { questionId: "q119", dependsOnQuestionId: "q033", requiredAnswer: true },
    { questionId: "q120", dependsOnQuestionId: "q033", requiredAnswer: true },
  ].filter(
    (d) => validQuestionIds.has(d.questionId) && validQuestionIds.has(d.dependsOnQuestionId)
  );

  const outDir = path.join(__dirname, "../src/data");
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(
    path.join(outDir, "categories.ts"),
    `// Auto-generated by scripts/generate-data.ts — do not edit manually\n\nexport interface Category {\n  id: string;\n  label: string;\n  description: string;\n}\n\nexport const CATEGORIES: Category[] = ${JSON.stringify(categories, null, 2)};\n\nexport const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(\n  CATEGORIES.map((c) => [c.id, c.label])\n);\n`
  );

  fs.writeFileSync(
    path.join(outDir, "questions.ts"),
    `// Auto-generated by scripts/generate-data.ts — do not edit manually\n\nexport interface QuestionCondition {\n  questionId: string;\n  dependsOnQuestionId: string;\n  requiredAnswer: boolean;\n}\n\nexport interface Question {\n  id: string;\n  text: string;\n  categoryIds?: string[];\n  priority?: number;\n  tags?: string[];\n}\n\nexport const QUESTIONS: Question[] = ${JSON.stringify(questions, null, 2)};\n\nexport const QUESTION_DEPENDENCIES: QuestionCondition[] = ${JSON.stringify(dependencies, null, 2)};\n`
  );

  fs.writeFileSync(
    path.join(outDir, "characters.ts"),
    `// Auto-generated by scripts/generate-data.ts — do not edit manually\n\nexport interface Character {\n  id: string;\n  name: string;\n  alternateNames?: string[];\n  description: string;\n  categoryIds: string[];\n  image?: string;\n  imageAlt?: string;\n  answers: Record<string, boolean>;\n  popularityWeight?: number;\n}\n\nexport const CHARACTERS: Character[] = ${JSON.stringify(characters, null, 2)};\n`
  );

  fs.writeFileSync(
    path.join(outDir, "index.ts"),
    `export { CHARACTERS, type Character } from "./characters";\nexport { QUESTIONS, QUESTION_DEPENDENCIES, type Question, type QuestionCondition } from "./questions";\nexport { CATEGORIES, CATEGORY_LABELS, type Category } from "./categories";\n`
  );

  console.log(`Generated ${characters.length} characters, ${questions.length} questions`);
  const avgAnswers =
    characters.reduce((s, c) => s + Object.keys(c.answers).length, 0) / characters.length;
  console.log(`Average answers per character: ${avgAnswers.toFixed(1)}`);
}

generate();
