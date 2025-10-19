import fs from "fs/promises";
import path from "path";
import OpenAI from "openai";
import { GeneratorKey as SafeKey, Grade } from "@/lib/types";

type AgentKey = SafeKey | "none";

type Unit = { unitNo: string; nameSi: string; desc?: string };

type MapEntry = {
  nameSi?: string;
  generatorKey?: SafeKey; // safe key only (no "none")
  constraints?: Record<string, unknown>;
};

type Mapping = {
  grade: Grade;
  unitMap: Record<string, MapEntry>;
};

const DATA_DIR = path.join(process.cwd(), "data", "grades");

async function readJson<T = any>(p: string): Promise<T | null> {
  try { return JSON.parse(await fs.readFile(p, "utf-8")) as T; } catch { return null; }
}
async function writeJson(p: string, data: unknown) {
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, JSON.stringify(data, null, 2), "utf-8");
}

function extractUnits(raw: any): Unit[] {
  const root =
    raw?.["ශ්‍රී ලංකා සාමාන්‍ය පෙළ ගණිත විෂය නිර්දේශය"] ||
    raw?.O_L_Mathematics_Syllabus ||
    raw?.["O/L_Mathematics_Syllabus"] ||
    raw?.OL_Mathematics_Syllabus ||
    raw?.O_L_Maths_Syllabus ||
    raw?.olMathematicsSyllabus ||
    null;

  const arr =
    (Array.isArray(root?.["පාඩම්"]) && root["පාඩම්"]) ||
    (Array.isArray(root?.Units) && root.Units) ||
    [];

  const units: Unit[] = [];
  for (const u of arr) {
    const no = String(u?.["පොදුවේ පාඩම අංකය"] ?? u?.unit_number ?? "");
    const name = String(u?.["පාඩම නාමය"] ?? u?.unit_name ?? "");
    const desc = String(u?.["විෂය විස්තරය"] ?? "");
    if (no) units.push({ unitNo: no, nameSi: name.trim(), desc: desc.trim() || undefined });
  }
  units.sort((a, b) => Number(a.unitNo) - Number(b.unitNo));
  return units;
}

function cleanName(s: string) {
  return (s || "").replace(/\s+\d+\s*$/, "").replace(/\s+/g, " ").trim();
}

const allowedSafe: ReadonlyArray<SafeKey> = ["percentages", "ratio", "angles", "simultaneous"] as const;
function isSafeKey(k: any): k is SafeKey {
  return allowedSafe.includes(k);
}

export async function classifyAndBuildMapping(grade: Grade, model = "gpt-4o-mini"): Promise<{ mapping: Mapping; unsupported: Unit[] }> {
  const gradeFile = path.join(DATA_DIR, `grade${grade}.si.json`);
  const raw = await readJson<any>(gradeFile);
  if (!raw) throw new Error(`Grade JSON not found: ${gradeFile}`);

  const units = extractUnits(raw);
  if (units.length === 0) {
    return { mapping: { grade, unitMap: {} }, unsupported: [] };
  }

  const system = `You are a Sri Lankan O/L Mathematics classifier.
Classify each lesson into one of: ["percentages","ratio","angles","simultaneous","none"].
If unsure, use "none". Return JSON: { unitMap: { "<unitNo>": { generatorKey: "...", nameSi?: "...", constraints?: {...} } } }.
Only use the allowed values exactly.`;

  const sample = units.map(u => ({
    unitNo: u.unitNo,
    nameSi: cleanName(u.nameSi) || `පාඩම ${u.unitNo}`,
    desc: u.desc || ""
  }));

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const resp = await client.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: system },
      { role: "user", content: `Grade: ${grade}\nAllowed generatorKey: percentages, ratio, angles, simultaneous, none\nLessons:\n${JSON.stringify(sample, null, 2)}` }
    ],
    temperature: 0.2
  });

  const content = resp.choices[0]?.message?.content || "{}";
  let parsed: any;
  try { parsed = JSON.parse(content); } catch { parsed = {}; }

  const out: Mapping = { grade, unitMap: {} };
  const unsupported: Unit[] = [];

  // merge existing mapping if present
  const existing = await readJson<Mapping>(path.join(DATA_DIR, `grade${grade}.map.json`));
  if (existing?.unitMap) out.unitMap = { ...existing.unitMap };

  const resultUnitMap: Record<string, any> = parsed?.unitMap || {};
  for (const u of units) {
    const sug = resultUnitMap[u.unitNo];
    if (!sug || !sug.generatorKey) {
      unsupported.push(u);
      continue;
    }
    const k = String(sug.generatorKey) as AgentKey;
    if (!isSafeKey(k)) { // excludes "none"
      unsupported.push(u);
      continue;
    }
    out.unitMap[u.unitNo] = {
      nameSi: cleanName(u.nameSi),
      generatorKey: k, // SafeKey only
      constraints: sug.constraints || undefined
    };
  }

  return { mapping: out, unsupported };
}

export async function writeMappingFile(mapping: Mapping) {
  const mapFile = path.join(DATA_DIR, `grade${mapping.grade}.map.json`);
  await writeJson(mapFile, mapping);
  return mapFile;
}