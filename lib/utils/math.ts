// Lightweight math helpers used across generators (no external deps)

export const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const choose = <T>(arr: T[]): T =>
  arr[Math.floor(Math.random() * arr.length)];

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const round2 = (x: number) => Math.round(x * 100) / 100;

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function simplifyFraction(n: number, d: number): { n: number; d: number } {
  const g = gcd(n, d || 1);
  let nn = n / g, dd = (d || 1) / g;
  if (dd < 0) { nn = -nn; dd = -dd; }
  return { n: nn, d: dd };
}

export function formatFraction(n: number, d: number): string {
  const { n: nn, d: dd } = simplifyFraction(n, d);
  return dd === 1 ? `${nn}` : `${nn}/${dd}`;
}

// Solve a 2x2 linear system:
// a1 x + b1 y = c1
// a2 x + b2 y = c2
// Returns null if determinant is 0.
// Also returns numerators so you can format as fractions if desired.
export function solve2x2(
  a1: number, b1: number, c1: number,
  a2: number, b2: number, c2: number
): { x: number; y: number; det: number; xNum: number; yNum: number } | null {
  const det = a1 * b2 - a2 * b1;
  if (det === 0) return null;
  const xNum = c1 * b2 - c2 * b1;
  const yNum = a1 * c2 - a2 * c1;
  const x = xNum / det;
  const y = yNum / det;
  return { x, y, det, xNum, yNum };
}