// Auto-mapping rules (Sinhala + English keywords). Extend as needed.
import { GeneratorKey } from "./types";
type Rule = { key: GeneratorKey; patterns: RegExp[] };

const RULES: Rule[] = [
{
key: "ratio",
patterns: [
/අනුපාත/i,
/සමානුපාත/i,
/ratio/i,
/proportion/i
]
},
{
key: "percentages",
patterns: [
/ප්‍රතිශත/i,
/%/, // any percentage symbol
/percentage/i,
/discount/i, // common in applied percentage problems
/වාට්ටම්/i
]
},
{
key: "angles",
patterns: [
/කෝණ/i,
/ත්‍රිකෝණ/i,
/∠/i,
/triangle/i,
/angle/i
]
},
{
key: "simultaneous",
patterns: [
/සමකාලීන/i,
/රේඛීය/i,
/simultaneous/i,
/linear/i,
/\bx\s*[+-]\sy\s=/i, // x+y=...
/\by\s*[+-]\sx\s=/i
]
}
];

// Some textbooks use legacy ASCII-like Sinhala strings. Add any known hints here.
// Example placeholders (you can expand if you know the patterns in your files):
const LEGACY_HINTS: Array<{ key: GeneratorKey; hints: RegExp[] }> = [
// { key: "percentages", hints: [/j¾.uQ,h/i] },
// { key: "angles", hints: [/j¾.M,h/i] }
];

export function guessGeneratorKeyFromText(...texts: string[]): GeneratorKey | null {
const joined = (texts.join(" ") || "").toLowerCase();

// Primary rules
for (const rule of RULES) {
if (rule.patterns.some((re) => re.test(joined))) return rule.key;
}

// Legacy ASCII-ish hints
for (const set of LEGACY_HINTS) {
if (set.hints.some((re) => re.test(joined))) return set.key;
}

return null;
}