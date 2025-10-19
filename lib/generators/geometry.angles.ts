import { nanoid } from "nanoid";
import { GenerateArgs, Question } from "../types";
import { randInt } from "../utils/math";

export function generateAngles(args: GenerateArgs, constraints?: any): Question[] {
  const out: Question[] = [];
  const [amin, amax] = constraints?.angleRange ?? [20, 120];

  for (let i = 0; i < args.count; i++) {
    const A = randInt(amin, Math.min(amax, 110));
    const B = randInt(amin, Math.min(amax, 170 - A - 10));
    const C = 180 - (A + B);
    if (C <= 0 || C > 140) { i--; continue; }

    const prompt = `ත්‍රිකෝණ ABC ට, ∠A = ${A}°, ∠B = ${B}°. ∠C සොයන්න.`;
    const steps = [
      "ත්‍රිකෝණයක කෝණ එකතුව 180° යි.",
      `∠C = 180° − (∠A + ∠B) = 180° − (${A}° + ${B}°) = ${C}°.`
    ];

    out.push({
      id: nanoid(),
      topicId: args.topicId,
      type: args.type,
      prompt,
      finalAnswer: `${C}°`,
      solutionSteps: steps,
      marks: 2,
      difficulty: args.difficulty,
      tags: ["geometry", "angles", "triangle-sum"]
    });
  }
  return out;
}