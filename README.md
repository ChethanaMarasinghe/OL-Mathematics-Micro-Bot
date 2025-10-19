# O/L Maths Micro Tutor (Sinhala)

- Grade 10/11 selector, lesson selector, difficulty, count.
- Generates Sinhala questions with step-by-step solutions (template + compute).
- Put your lesson JSONs in `data/grades/grade10.si.json` and `grade11.si.json`.

## Quick start
1. npm install
2. npm run dev
3. Visit http://localhost:3000

## Add/Update lessons
- Edit `data/grades/grade10.si.json` and `data/grades/grade11.si.json`.
- Each topic must have:
  - id: string (unique)
  - nameSi: string (Sinhala lesson name shown in UI)
  - generatorKey: one of ["simultaneous", "percentages", "ratio", "angles"]
  - constraints: optional numeric bounds, etc.

You can add more generator types later by creating files in `lib/generators/` and mapping them in `lib/generators/index.ts`.