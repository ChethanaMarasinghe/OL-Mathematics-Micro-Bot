import { nanoid } from "nanoid";
import { GenerateArgs, Question } from "../types";
import { randInt, solve2x2, formatFraction } from "../utils/math";

export function generateSimultaneous(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const count = args.count;

  // Difficulty-aware ranges (overrides if constraints provided)
  const diff = args.difficulty;
  const solRange: [number, number] =
    constraints?.solutionRange ??
    (diff === "simple" ? [-5, 5] : diff === "hard" ? [-12, 12] : [-9, 9]);
  const coeffRange: [number, number] =
    constraints?.coeffRange ??
    (diff === "simple" ? [-5, 5] : diff === "hard" ? [-12, 12] : [-9, 9]);
  const integersOnly: boolean = constraints?.integersOnly ?? true;

  let tries = 0;
  while (out.length < count && tries < count * 80) {
    tries++;

    const xSol = randInt(solRange[0], solRange[1]);
    const ySol = randInt(solRange[0], solRange[1]);

    const a1 = nonZero(coeffRange);
    const b1 = nonZero(coeffRange);
    const a2 = nonZero(coeffRange);
    const b2 = nonZero(coeffRange);
    const det = a1 * b2 - a2 * b1;
    if (det === 0) continue;

    const c1 = a1 * xSol + b1 * ySol;
    const c2 = a2 * xSol + b2 * ySol;

    const prompt = `පහත සමකාලීන රේඛීය සමීකරණ දෙක විසඳන්න:
${a1}x + ${b1}y = ${c1}
${a2}x + ${b2}y = ${c2}`;

    const solved = solve2x2(a1, b1, c1, a2, b2, c2);
    if (!solved) continue;

    const xAns = integersOnly ? `${xSol}` : formatFraction(solved.xNum, solved.det);
    const yAns = integersOnly ? `${ySol}` : formatFraction(solved.yNum, solved.det);

    const steps = eliminationSteps(a1, b1, c1, a2, b2, c2);

    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt,
      finalAnswer: `x = ${xAns}, y = ${yAns}`,
      solutionSteps: steps,
      marks: diff === "hard" ? 5 : diff === "medium" ? 4 : 3,
      difficulty: diff,
      tags: ["algebra", "simultaneous"]
    });
  }
  return out;
}

function nonZero([min, max]: [number, number]) {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

function eliminationSteps(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number) {
  const m1 = Math.abs(b2);
  const m2 = Math.abs(b1);
  const eq1 = `${a1}x + ${b1}y = ${c1}`;
  const eq2 = `${a2}x + ${b2}y = ${c2}`;

  const A1 = a1 * m1, B1 = b1 * m1, C1 = c1 * m1;
  const A2 = a2 * m2, B2 = b2 * m2, C2 = c2 * m2;

  const sameSign = Math.sign(b1) === Math.sign(b2);
  const op = sameSign ? "අඩු කරන්න" : "එකතු කරන්න";
  const Ax = sameSign ? A1 - A2 : A1 + A2;
  const Cx = sameSign ? C1 - C2 : C1 + C2;

  return [
    "y ඉවත් කිරීමට ඉවත් කිරීමේ ක්‍රමය භාවිත කරන්න.",
    "y ගුණාංක සමාන කිරීමට සමීකරණ ගුණ කරන්න:",
    `• ${m1}(${eq1}) → ${A1}x + ${B1}y = ${C1}`,
    `• ${m2}(${eq2}) → ${A2}x + ${B2}y = ${C2}`,
    `දැන් y ඉවත් කිරීමට සමීකරණ ${op}:`,
    `${Ax}x = ${Cx} ⇒ x = ${formatFraction(Cx, Ax)}`,
    "ලැබූ x අගය සමීකරණයකට ප්‍රතිස්ථාපනය කර y සොයන්න.",
    `උදාහරණයක් ලෙස, ${eq1} තුළ: ${b1}y = ${c1} - ${a1}x ⇒ y = (${c1} - ${a1}x) / ${b1}.`
  ];
}