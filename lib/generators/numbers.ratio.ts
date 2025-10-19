import { nanoid } from "nanoid";
import { GenerateArgs, Question } from "../types";
import { randInt, round2 } from "../utils/math";

export function generateRatio(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const diff = args.difficulty;

  const totalRange: [number, number] = constraints?.totalRange ??
    (diff === "simple" ? [30, 150] : diff === "hard" ? [100, 500] : [30, 300]);

  const ratioTermRange: [number, number] = constraints?.ratioTermRange ??
    (diff === "simple" ? [1, 7] : diff === "hard" ? [2, 12] : [1, 9]);

  const partsRange: [number, number] = constraints?.partsRange ??
    (diff === "simple" ? [2, 2] : diff === "hard" ? [2, 3] : [2, 3]);

  for (let i = 0; i < args.count; i++) {
    const parts = randInt(partsRange[0], partsRange[1]);
    const ratio = Array.from({ length: parts }, () => randInt(ratioTermRange[0], ratioTermRange[1]));
    const total = randInt(totalRange[0], totalRange[1]);
    const sum = ratio.reduce((a, b) => a + b, 0);
    const share = round2(total / sum);
    const shares = ratio.map((r) => round2(r * share));

    const prompt = `${total} අනුපාතය ${ratio.join(" : ")} අනුව බෙදන්න.`;
    const ans = shares.map((s, i) => `කොටස ${i + 1}: ${s}`).join(", ");
    const steps = [
      `අනුපාත කොටස් එකතුව = ${sum}`,
      `එක කොටස = මුළු / එකතුව = ${total} / ${sum} = ${share}`,
      ...shares.map((s, i) => `කොටස ${i + 1} = ${ratio[i]} × ${share} = ${s}`)
    ];

    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt,
      finalAnswer: ans,
      solutionSteps: steps,
      marks: args.difficulty === "hard" ? 3 : 2,
      difficulty: args.difficulty,
      tags: ["ratio", "proportion"]
    });
  }
  return out;
}