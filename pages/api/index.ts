import type { NextApiRequest, NextApiResponse } from "next";
import type { Grade, Difficulty, QuestionType, OptionTopic } from "@/lib/types";
import { listOptionsByGrade, resolveOptionById } from "@/lib/utils"; // server-only import is OK here
import { generateByKey } from "@/lib/generators";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const grade = ((req.query.grade as string) || "10") as Grade;
      if (!["10", "11"].includes(grade)) return res.status(400).json({ error: "invalid grade" });

      const options: OptionTopic[] = await listOptionsByGrade(grade); // returns ALL
      const counts = {
        total: options.length,
        supported: options.filter((o: OptionTopic) => o.supported).length,
        unsupported: options.filter((o: OptionTopic) => !o.supported).length
      };
      return res.status(200).json({ grade, counts, options });
    }

    if (req.method === "POST") {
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
        return res.status(400).json({ error: "Lesson not supported yet." });
      }

      const questions = generateByKey(opt.generatorKey, { topicId, count, difficulty: d, type: t }, opt.constraints);
      return res.status(200).json({ grade: g, topicId, count: questions.length, questions });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err: any) {
    console.error("API /api error:", err);
    return res.status(500).json({ error: err?.message ?? "Internal error" });
  }
}