import { SEED_QUESTIONS } from "./questions";
import { SEED_CHARACTERS, SeedCharacter } from "./characters";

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
): BoolAnswer | null {
  const mapping = TAG_QUESTION_MAP[questionId];
  if (mapping) {
    for (const tag of character.tags) {
      if (mapping[tag]) return mapping[tag];
    }
  }

  for (const [franchise, questionIds] of Object.entries(FRANCHISE_QUESTIONS)) {
    if (questionIds.includes(questionId)) {
      return hasTag(character, franchise) ? true : false;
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
    if (hasTag(character, "fictional")) return true;
    return null;
  }

  if (questionId === "q003") {
    if (hasTag(character, "creature") || hasTag(character, "robot")) return false;
    return true;
  }

  return null;
}

export function generateCharacterQuestionRelations(): Array<{
  characterId: string;
  questionId: string;
  expectedValue: BoolAnswer;
  confidence: number;
}> {
  const relations: Array<{
    characterId: string;
    questionId: string;
    expectedValue: BoolAnswer;
    confidence: number;
  }> = [];

  for (const character of SEED_CHARACTERS) {
    for (const question of SEED_QUESTIONS) {
      const answer = inferAnswer(character, question.id);
      if (answer !== null) {
        relations.push({
          characterId: character.id,
          questionId: question.id,
          expectedValue: answer,
          confidence: 0.92,
        });
      }
    }
  }

  return relations;
}

export { SEED_QUESTIONS, SEED_CHARACTERS };
