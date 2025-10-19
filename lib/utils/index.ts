import fs from "fs/promises";
import path from "path";
import { Grade, LessonTopic, GeneratorKey } from "../types";

export interface OptionTopic {
  id: string;
  unitNo: string;
  nameSi: string;
  generatorKey?: GeneratorKey | null;
  constraints?: Record<string, unknown>;
  supported: boolean;
}

type Mapping = {
  grade: Grade;
  unitMap: Record<
    string,
    {
      nameSi?: string;
      generatorKey?: GeneratorKey;
      constraints?: Record<string, unknown>;
    }
  >;
};

const DATA_DIR = path.join(process.cwd(), "data", "grades");

async function readJson<T = any>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function cleanUnitName(s: string): string {
  if (!s) return "පාඩම";
  const trimmed = s.replace(/\s+\d+\s*$/, "").replace(/\s+/g, " ").trim();
  return trimmed || "පාඩම";
}

function extractRoot(raw: any) {
  if (!raw || typeof raw !== "object") return undefined;
  const candidates = [
    "ශ්‍රී ලංකා සාමාන්‍ය පෙළ ගණිත විෂය නිර්දේශය",
    "O_L_Mathematics_Syllabus",
    "O_L_Maths_Syllabus",
    "OL_Mathematics_Syllabus",
    "olMathematicsSyllabus",
    "O/L_Mathematics_Syllabus"
  ];
  for (const k of candidates) if (raw[k]) return raw[k];
  return undefined;
}

function getUnits(root: any): any[] {
  if (!root || typeof root !== "object") return [];
  return (
    (Array.isArray(root["පාඩම්"]) && root["පාඩම්"]) ||
    (Array.isArray(root.Units) && root.Units) ||
    []
  );
}

function getUnitNumber(u: any): string {
  const v = u?.unit_number ?? u?.["පොදුවේ පාඩම අංකය"] ?? u?.["අංකය"];
  return String(v ?? "");
}

function getUnitName(u: any): string {
  const v = u?.unit_name ?? u?.["පාඩම නාමය"] ?? u?.["පාඩම"];
  return cleanUnitName(String(v ?? ""));
}

function supportedKey(k: any): k is GeneratorKey {
  return k === "ratio" || k === "percentages" || k === "angles" || k === "simultaneous";
}

function guessGeneratorKeyFromText(...texts: string[]): GeneratorKey | null {
  const s = (texts.join(" ") || "").toLowerCase();

  const rules: Array<{ key: GeneratorKey; patterns: RegExp[] }> = [
    { key: "ratio", patterns: [/අනුපාත/i, /සමානුපාත/i, /ratio/i, /proportion/i] },
    { key: "percentages", patterns: [/ප්‍රතිශත/i, /%/, /percentage/i, /discount/i, /වාට්ටම්/i] },
    { key: "angles", patterns: [/කෝණ/i, /ත්‍රිකෝණ/i, /∠/i, /triangle/i, /angle/i] },
    { key: "simultaneous", patterns: [/සමකාලීන/i, /රේඛීය/i, /simultaneous/i, /linear/i, /\bx\s*[+\-]\s*y\s*=/i, /\by\s*[+\-]\s*x\s*=/i] }
  ];

  for (const r of rules) {
    if (r.patterns.some((re) => re.test(s))) return r.key;
  }
  return null;
}

export async function listOptionsByGrade(grade: Grade): Promise<OptionTopic[]> {
  const gradeFile = path.join(DATA_DIR, `grade${grade}.si.json`);
  const mapFile = path.join(DATA_DIR, `grade${grade}.map.json`);

  const raw = await readJson<any>(gradeFile);
  const map = (await readJson<Mapping>(mapFile)) || { grade, unitMap: {} as any };

  const root = extractRoot(raw) || {};
  const units = getUnits(root);
  const out: OptionTopic[] = [];

  for (const u of units) {
    const unitNo = getUnitNumber(u);
    const name = getUnitName(u);
    const override = map.unitMap?.[unitNo];

    const guessed = guessGeneratorKeyFromText(name, u?.["විෂය විස්තරය"] ?? "");
    const generatorKey = override?.generatorKey ?? guessed;

    out.push({
      id: `G${grade}-UNIT-${String(unitNo).padStart(3, "0")}`,
      unitNo,
      nameSi: override?.nameSi || name,
      generatorKey: generatorKey || null,
      constraints: override?.constraints,
      supported: supportedKey(generatorKey)
    });
  }

  out.sort((a, b) => Number(a.unitNo) - Number(b.unitNo));
  return out;
}

export async function listSupportedTopics(grade: Grade): Promise<LessonTopic[]> {
  const options = await listOptionsByGrade(grade);
  return options
    .filter((o: OptionTopic) => o.supported && o.generatorKey)
    .map((o: OptionTopic) => ({
      id: o.id,
      nameSi: o.nameSi,
      generatorKey: o.generatorKey!,
      constraints: o.constraints
    }));
}

export async function resolveOptionById(grade: Grade, topicId: string) {
  const options = await listOptionsByGrade(grade);
  return options.find((o: OptionTopic) => o.id === topicId) || null;
}

export async function findTopic(grade: Grade, topicId: string): Promise<LessonTopic | undefined> {
  const supported = await listSupportedTopics(grade);
  return supported.find((t: LessonTopic) => t.id === topicId);
}