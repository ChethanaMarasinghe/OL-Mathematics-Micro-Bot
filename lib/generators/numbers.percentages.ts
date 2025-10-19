import { nanoid } from "nanoid";
import { GenerateArgs, Question } from "../types";
import { randInt, choose, round2 } from "../utils/math";

export function generatePercentages(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const diff = args.difficulty;

  // Defaults differ by difficulty, overridden by constraints if present
  const baseRange = constraints?.baseRange ??
    (diff === "simple" ? [20, 200] : diff === "hard" ? [100, 1000] : [20, 500]);
  const percentRange = constraints?.percentRange ??
    (diff === "simple" ? [5, 25] : diff === "hard" ? [10, 45] : [5, 35]);

  type Kind = "percent-of" | "increase" | "decrease" | "reverse";
  const variants: Kind[] = ["percent-of", "increase", "decrease", "reverse"];

  for (let i = 0; i < args.count; i++) {
    const kind = choose(variants);
    const P = randInt(percentRange[0], percentRange[1]);
    const [baseMin, baseMax] = baseRange;

    if (kind === "percent-of") {
      const N = randInt(baseMin, baseMax);
      const ans = round2((P / 100) * N);
      out.push(makeQ(args, `${N} හි ${P}% සොයන්න.`, `${ans}`, [
        `(${P}/100) × ${N} = ${ans}`
      ], ["percentages", "percent-of"]));
    } else if (kind === "increase") {
      const original = randInt(baseMin, baseMax);
      const newVal = round2(original * (1 + P / 100));
      out.push(makeQ(args, `මිල ${P}% කින් වැඩිවී ${newVal} වී ඇත. මුල් මිල කීයද?`, `${original}`, [
        `මුල් වටිනාකම x යි. x × (1 + ${P}/100) = ${newVal}`,
        `x = ${newVal} / ${1 + P / 100} = ${original}`
      ], ["percentages", "increase", "reverse-percentage"]));
    } else if (kind === "decrease") {
      const original = randInt(baseMin, baseMax);
      const newVal = round2(original * (1 - P / 100));
      out.push(makeQ(args, `වටිනාකම ${P}% කින් අඩුවී ${newVal} වී ඇත. මුල් වටිනාකම සොයන්න.`, `${original}`, [
        `මුල් වටිනාකම x යි. x × (1 - ${P}/100) = ${newVal}`,
        `x = ${newVal} / ${1 - P / 100} = ${original}`
      ], ["percentages", "decrease", "reverse-percentage"]));
    } else {
      const original = randInt(baseMin, baseMax);
      const final = round2(original * (1 + P / 100));
      const inc = round2(final - original);
      out.push(makeQ(args, `${P}% කින් වැඩි කළ විට මුදල ${final} වේ. වැඩිවූ ප්‍රමාණය සොයන්න.`, `${inc}`, [
        `වැඩිවීම = අවසාන − මුල් = ${final} − ${original} = ${inc}`,
        `සත්‍යාපනය: ${original} × (1 + ${P}/100) = ${final}`
      ], ["percentages", "increase-amount"]));
    }
  }
  return out;
}

function makeQ(
  args: GenerateArgs,
  prompt: string,
  finalAnswer: string,
  steps: string[],
  tags: string[]
): Question {
  const marks = args.difficulty === "hard" ? 3 : 2;
  return {
    id: nanoid(),
    topicId: args.topicId,
    type: args.type,
    prompt,
    finalAnswer,
    solutionSteps: steps,
    marks,
    difficulty: args.difficulty,
    tags
  };
}