import { AnswerValue } from "../../src/types";
import { SEED_QUESTIONS } from "./questions";
import { SEED_CHARACTERS, SeedCharacter } from "./characters";

const TAG_QUESTION_MAP: Record<string, Record<string, AnswerValue>> = {
  q001: { real: "yes", fictional: "no" },
  q002: { alive: "yes", deceased: "no", alive_fictional: "yes" },
  q003: { human: "yes", creature: "no", robot: "no" },
  q004: { male: "yes", female: "no" },
  q005: { female: "yes", male: "no" },
  q006: { musician: "yes", music: "yes" },
  q007: { video_game: "yes", nintendo: "yes", pokemon: "yes", minecraft: "yes", zelda: "yes" },
  q008: { supernatural: "yes", magic: "yes" },
  q009: { athlete: "yes", soccer: "yes", basketball: "yes", tennis: "yes", boxing: "yes", olympic: "yes" },
  q010: { animated: "yes", anime: "yes", ghibli: "yes" },
  q011: { mask: "yes", disguise: "yes" },
  q012: { royalty: "yes" },
  q013: { movie: "yes" },
  q014: { tv: "yes", streaming: "yes" },
  q015: { villain: "yes" },
  q016: { superhero: "yes" },
  q017: { book: "yes" },
  q018: { american: "yes" },
  q019: { european: "yes" },
  q020: { asian: "yes" },
  q021: { scientist: "yes", inventor: "yes" },
  q022: { political: "yes" },
  q023: { comedy: "yes" },
  q024: { marvel: "yes" },
  q025: { dc: "yes" },
  q026: { star_wars: "yes" },
  q027: { harry_potter: "yes" },
  q028: { disney: "yes" },
  q029: { nintendo: "yes" },
  q030: { musician: "yes" },
  q031: { athlete: "yes" },
  q032: { "20th_century": "yes" },
  q033: { ancient: "yes" },
  q034: { magic: "yes" },
  q035: { sword: "yes" },
  q036: { firearms: "yes" },
  q037: { intelligent: "yes" },
  q038: { strong: "yes" },
  q039: { creature: "yes" },
  q040: { robot: "yes" },
  q041: { horror: "yes" },
  q042: { fantasy: "yes" },
  q043: { sci_fi: "yes" },
  q044: { internet: "yes", youtube: "yes" },
  q045: { ancient: "yes" },
  q046: { red: "yes" },
  q047: { cape: "yes" },
  q048: { bald: "yes" },
  q050: { anime: "yes" },
  q051: { pixar: "yes" },
  q052: { lotr: "yes" },
  q053: { game_of_thrones: "yes" },
  q054: { simpsons: "yes" },
  q055: { spongebob: "yes" },
  q056: { pokemon: "yes" },
  q057: { minecraft: "yes" },
  q059: { zelda: "yes" },
  q060: { nintendo: "yes" },
  q061: { detective: "yes" },
  q062: { pirate: "yes" },
  q063: { spy: "yes" },
  q065: { mentor: "yes" },
  q068: { rap: "yes" },
  q069: { rock: "yes" },
  q070: { pop: "yes" },
  q071: { soccer: "yes" },
  q072: { basketball: "yes" },
  q073: { tennis: "yes" },
  q074: { olympic: "yes" },
  q075: { boxing: "yes" },
  q076: { greek: "yes" },
  q077: { norse: "yes" },
  q078: { wizard: "yes" },
  q080: { vampire: "yes" },
  q083: { comic: "yes" },
  q086: { talk_show: "yes" },
  q089: { western: "yes" },
  q090: { crime: "yes" },
  q092: { streaming: "yes" },
  q093: { "21st_century": "yes" },
  q094: { glasses: "yes" },
  q095: { beard: "yes" },
  q098: { young: "yes" },
  q099: { elderly: "yes" },
  q100: { wealthy: "yes" },
  q101: { fairy_tale: "yes" },
  q102: { ghibli: "yes" },
  q103: { dragon_ball: "yes" },
  q104: { one_piece: "yes" },
  q105: { naruto: "yes" },
  q106: { james_bond: "yes" },
  q107: { mcu: "yes" },
  q108: { batman: "yes" },
  q110: { superman: "yes" },
  q111: { witcher: "yes" },
  q112: { stranger_things: "yes" },
  q113: { friends: "yes" },
  q114: { the_office: "yes" },
  q115: { breaking_bad: "yes" },
  q117: { artist: "yes" },
  q119: { greek: "yes" },
  q120: { roman: "yes" },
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
  elseValue: AnswerValue;
}> = [
  { questionId: "q001", ifTag: "real", elseValue: "no" },
  { questionId: "q001", ifTag: "fictional", elseValue: "yes" },
  { questionId: "q016", ifTag: "superhero", elseValue: "no" },
  { questionId: "q015", ifTag: "villain", elseValue: "no" },
  { questionId: "q007", ifTag: "video_game", elseValue: "no" },
  { questionId: "q010", ifTag: "animated", elseValue: "no" },
  { questionId: "q009", ifTag: "athlete", elseValue: "no" },
  { questionId: "q006", ifTag: "musician", elseValue: "no" },
  { questionId: "q021", ifTag: "scientist", elseValue: "no" },
  { questionId: "q004", ifTag: "male", elseValue: "no" },
  { questionId: "q005", ifTag: "female", elseValue: "no" },
];

function hasTag(character: SeedCharacter, tag: string): boolean {
  return character.tags.includes(tag);
}

function inferAnswer(
  character: SeedCharacter,
  questionId: string
): AnswerValue | null {
  const mapping = TAG_QUESTION_MAP[questionId];
  if (mapping) {
    for (const tag of character.tags) {
      if (mapping[tag]) return mapping[tag];
    }
  }

  for (const [franchise, questionIds] of Object.entries(FRANCHISE_QUESTIONS)) {
    if (questionIds.includes(questionId)) {
      return hasTag(character, franchise) ? "yes" : "no";
    }
  }

  for (const def of CATEGORY_DEFAULTS) {
    if (def.questionId === questionId) {
      return hasTag(character, def.ifTag) ? "yes" : def.elseValue;
    }
  }

  if (questionId === "q002") {
    if (hasTag(character, "deceased")) return "no";
    if (hasTag(character, "alive")) return "yes";
    if (hasTag(character, "fictional")) return "probably";
    return null;
  }

  if (questionId === "q003") {
    if (hasTag(character, "creature") || hasTag(character, "robot")) return "no";
    return "yes";
  }

  return null;
}

export function generateCharacterQuestionRelations(): Array<{
  characterId: string;
  questionId: string;
  expectedValue: AnswerValue;
  confidence: number;
}> {
  const relations: Array<{
    characterId: string;
    questionId: string;
    expectedValue: AnswerValue;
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
