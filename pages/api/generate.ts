import type { NextApiRequest, NextApiResponse } from "next";
import { Grade, Difficulty, QuestionType } from "../../lib/types";
import { resolveOptionById } from "../../lib/utils";
import { generateByKey } from "../../lib/generators";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

try {
const { grade, topicId, count, difficulty, type } = req.body ?? {};
const g = ((grade || "10") as Grade);
const d = ((difficulty || "medium") as Difficulty);
const t = ((type || "structured") as QuestionType);
if (!["10", "11"].includes(g)) return res.status(400).json({ error: "invalid grade" });
if (!topicId) return res.status(400).json({ error: "topicId is required" });
if (!count || count < 1 || count > 50) return res.status(400).json({ error: "count must be 1..50" });
if (!["simple", "medium", "hard"].includes(d)) return res.status(400).json({ error: "invalid difficulty" });
if (!["short-answer", "structured"].includes(t)) return res.status(400).json({ error: "invalid type" });

const opt = await resolveOptionById(g, topicId);
if (!opt) return res.status(404).json({ error: "lesson not found" });
if (!opt.supported || !opt.generatorKey) {
  return res.status(400).json({ error: "This lesson is not supported yet (no generator). Update auto-map rules or add a generator." });
}

const questions = generateByKey(
  opt.generatorKey,
  { topicId, count, difficulty: d, type: t },
  opt.constraints
);

return res.status(200).json({ grade: g, topicId, count: questions.length, questions });
} catch (err: any) {
console.error("generate API error:", err);
return res.status(500).json({ error: err?.message ?? "Internal error" });
}
}