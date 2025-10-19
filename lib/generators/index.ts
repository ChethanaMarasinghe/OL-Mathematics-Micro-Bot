import { GenerateArgs, Question, GeneratorKey } from "../types";
import { nanoid } from "nanoid";

const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const round2 = (x: number) => Math.round(x * 100) / 100;

// Percentages
function generatePercentages(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const diff = args.difficulty;
  const baseRange = constraints?.baseRange ?? (diff === "simple" ? [20, 200] : diff === "hard" ? [100, 1000] : [20, 500]);
  const percentRange = constraints?.percentRange ?? (diff === "simple" ? [5, 25] : diff === "hard" ? [10, 45] : [5, 35]);

  for (let i = 0; i < args.count; i++) {
    const P = randInt(percentRange[0], percentRange[1]);
    const N = randInt(baseRange[0], baseRange[1]);
    const ans = round2((P / 100) * N);
    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt: `${N} හි ${P}% සොයන්න.`,
      finalAnswer: `${ans}`,
      solutionSteps: [ `(${P}/100) × ${N} = ${ans}` ],
      marks: diff === "hard" ? 3 : 2,
      difficulty: diff,
      tags: ["percentages", "percent-of"]
    });
  }
  return out;
}

// Ratio
function generateRatio(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const diff = args.difficulty;
  const totalRange: [number, number] = constraints?.totalRange ?? (diff === "simple" ? [30, 150] : diff === "hard" ? [100, 500] : [30, 300]);
  const ratioTermRange: [number, number] = constraints?.ratioTermRange ?? (diff === "simple" ? [1, 7] : diff === "hard" ? [2, 12] : [1, 9]);

  for (let i = 0; i < args.count; i++) {
    const a = randInt(ratioTermRange[0], ratioTermRange[1]);
    const b = randInt(ratioTermRange[0], ratioTermRange[1]);
    const total = randInt(totalRange[0], totalRange[1]);
    const sum = a + b;
    const onePart = round2(total / sum);
    const shareA = round2(a * onePart);
    const shareB = round2(b * onePart);

    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt: `${total} අනුපාතය ${a} : ${b} අනුව බෙදන්න.`,
      finalAnswer: `කොටස 1: ${shareA}, කොටස 2: ${shareB}`,
      solutionSteps: [
        `අනුපාත කොටස් එකතුව = ${sum}`,
        `එක කොටස = ${total} / ${sum} = ${onePart}`,
        `කොටස 1 = ${a} × ${onePart} = ${shareA}`,
        `කොටස 2 = ${b} × ${onePart} = ${shareB}`
      ],
      marks: diff === "hard" ? 3 : 2,
      difficulty: diff,
      tags: ["ratio", "proportion"]
    });
  }
  return out;
}

// Angles (triangle sum)
function generateAngles(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const [amin, amax] = constraints?.angleRange ?? [20, 120];

  for (let i = 0; i < args.count; i++) {
    const A = randInt(amin, Math.min(amax, 110));
    const B = randInt(amin, Math.min(amax, 170 - A - 10));
    const C = 180 - (A + B);
    if (C <= 0 || C > 140) { i--; continue; }
    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt: `ත්‍රිකෝණ ABC ට, ∠A = ${A}°, ∠B = ${B}°. ∠C සොයන්න.`,
      finalAnswer: `${C}°`,
      solutionSteps: [
        "ත්‍රිකෝණයක කෝණ එකතුව 180° යි.",
        `∠C = 180° − (${A}° + ${B}°) = ${C}°.`
      ],
      marks: 2,
      difficulty: args.difficulty,
      tags: ["geometry", "angles", "triangle-sum"]
    });
  }
  return out;
}

// Simultaneous equations
function generateSimultaneous(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const diff = args.difficulty;
  const solRange: [number, number] = constraints?.solutionRange ?? (diff === "simple" ? [-5, 5] : diff === "hard" ? [-12, 12] : [-9, 9]);
  const coeffRange: [number, number] = constraints?.coeffRange ?? (diff === "simple" ? [-5, 5] : diff === "hard" ? [-12, 12] : [-9, 9]);

  const nonZero = ([min, max]: [number, number]) => { let v = 0; while (v === 0) v = randInt(min, max); return v; };

  for (let i = 0; i < args.count; i++) {
    const xSol = randInt(solRange[0], solRange[1]);
    const ySol = randInt(solRange[0], solRange[1]);

    const a1 = nonZero(coeffRange);
    const b1 = nonZero(coeffRange);
    const a2 = nonZero(coeffRange);
    const b2 = nonZero(coeffRange);
    const det = a1 * b2 - a2 * b1;
    if (det === 0) { i--; continue; }

    const c1 = a1 * xSol + b1 * ySol;
    const c2 = a2 * xSol + b2 * ySol;

    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt: `පහත සමකාලීන රේඛීය සමීකරණ දෙක විසඳන්න:
${a1}x + ${b1}y = ${c1}
${a2}x + ${b2}y = ${c2}`,
      finalAnswer: `x = ${xSol}, y = ${ySol}`,
      solutionSteps: [
        "y ඉවත් කිරීමට ඉවත් කිරීමේ ක්‍රමය භාවිත කරන්න.",
        "y ගුණාංක සමාන කිරීමට සමීකරණ ගුණ කරන්න.",
        "එවිට එක්සත්/අඩු කිරීමෙන් x සොයන්න. පසුව y සොයන්න."
      ],
      marks: diff === "hard" ? 5 : diff === "medium" ? 4 : 3,
      difficulty: diff,
      tags: ["algebra", "simultaneous"]
    });
  }
  return out;
}

type GenFn = (args: GenerateArgs, constraints?: any) => Question[];

const MAP: Record<GeneratorKey, GenFn> = {
  simultaneous: generateSimultaneous,
  percentages: generatePercentages,
  ratio: generateRatio,
  angles: generateAngles
};

export function generateByKey(key: GeneratorKey, args: GenerateArgs, constraints?: any): Question[] {
  const fn = MAP[key];
  if (!fn) throw new Error(`No generator for key: ${key}`);
  return fn(args, constraints);
}