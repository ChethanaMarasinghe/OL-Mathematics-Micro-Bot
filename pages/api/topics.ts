import type { NextApiRequest, NextApiResponse } from "next";
import { listOptionsByGrade } from "../../lib/utils";
import { Grade } from "../../lib/types";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

try {
const grade = ((req.query.grade as string) || "10") as Grade;
if (!["10", "11"].includes(grade)) {
return res.status(400).json({ error: "invalid grade" });
}
const options = await listOptionsByGrade(grade);
// Example: how many are supported vs not
const counts = {
total: options.length,
supported: options.filter((o) => o.supported).length,
unsupported: options.filter((o) => !o.supported).length
};
return res.status(200).json({ grade, counts, options });
} catch (err: any) {
console.error("topics API error:", err);
return res.status(500).json({ error: err?.message ?? "Internal error" });
}
}