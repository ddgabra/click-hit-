import { CHARACTERS, QUESTIONS } from "../src/data";

function validate() {
  const issues: string[] = [];
  const questionIds = new Set(QUESTIONS.map((q) => q.id));

  const charIds = new Set<string>();
  const charNames = new Map<string, string>();

  for (const char of CHARACTERS) {
    if (charIds.has(char.id)) {
      issues.push(`Duplicate character ID: ${char.id}`);
    }
    charIds.add(char.id);

    const normName = char.name.toLowerCase().trim();
    if (charNames.has(normName)) {
      issues.push(`Duplicate character name: "${char.name}" and "${charNames.get(normName)}"`);
    }
    charNames.set(normName, char.name);

    if (!char.description?.trim()) {
      issues.push(`Character "${char.name}" missing description`);
    }
    if (!char.categoryIds?.length) {
      issues.push(`Character "${char.name}" missing categories`);
    }

    const answerCount = Object.keys(char.answers).length;
    if (answerCount < 15) {
      issues.push(`Character "${char.name}" has only ${answerCount} answers (min 15)`);
    }

    for (const qId of Object.keys(char.answers)) {
      if (!questionIds.has(qId)) {
        issues.push(`Character "${char.name}" references unknown question: ${qId}`);
      }
      const val = char.answers[qId];
      if (typeof val !== "boolean") {
        issues.push(`Character "${char.name}" has non-boolean answer for ${qId}`);
      }
    }

    if (char.image) {
      issues.push(`Character "${char.name}" references image — verify path exists: ${char.image}`);
    }
  }

  const qIds = new Set<string>();
  const qTexts = new Map<string, string>();
  for (const q of QUESTIONS) {
    if (qIds.has(q.id)) {
      issues.push(`Duplicate question ID: ${q.id}`);
    }
    qIds.add(q.id);

    const norm = q.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
    if (qTexts.has(norm)) {
      issues.push(`Duplicate question text: "${q.text}"`);
    }
    qTexts.set(norm, q.text);
  }

  for (const q of QUESTIONS) {
    let yesCount = 0;
    let noCount = 0;
    for (const char of CHARACTERS) {
      const a = char.answers[q.id];
      if (a === true) yesCount++;
      else if (a === false) noCount++;
    }
    if (yesCount === 0 && noCount === 0) {
      issues.push(`Question "${q.text}" has no character answers`);
    }
    if (yesCount === CHARACTERS.length || noCount === CHARACTERS.length) {
      issues.push(`Question "${q.text}" answered identically by all characters`);
    }
  }

  console.log(`Characters: ${CHARACTERS.length}, Questions: ${QUESTIONS.length}`);

  if (issues.length === 0) {
    console.log("Validation passed with no issues.");
    process.exit(0);
  } else {
    console.log(`Found ${issues.length} issues:`);
    issues.forEach((i) => console.log(`  - ${i}`));
    process.exit(1);
  }
}

validate();
