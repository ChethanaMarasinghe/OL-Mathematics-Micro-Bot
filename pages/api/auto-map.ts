import type { NextApiRequest, NextApiResponse } from "next";
import { classifyAndBuildMapping, writeMappingFile } from "@/lib/agent/classify";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    const { grade, write, model } = req.body ?? {};
    if (!["10", "11"].includes(grade)) return res.status(400).json({ error: "grade must be '10' or '11'" });

    const { mapping, unsupported } = await classifyAndBuildMapping(grade, model || "gpt-4o-mini");

    let file: string | undefined;
    if (write === true) {
      file = await writeMappingFile(mapping);
    }

    return res.status(200).json({
      grade,
      wrote: write === true,
      file,
      supportedCount: Object.keys(mapping.unitMap).length,
      unsupportedCount: unsupported.length,
      unsupported,
      mapping
    });
  } catch (err: any) {
    console.error("auto-map error:", err);
    return res.status(500).json({ error: err?.message ?? "Internal error" });
  }
}