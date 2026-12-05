export interface ParsedCgpa {
  score: number;
  max: number;
}

/**
 * Parses a "8.0 / 10.0" style CGPA string. Returns null when the format is
 * unrecognised so callers can fall back to plain text.
 */
export function parseCgpa(raw: string): ParsedCgpa | null {
  const match = raw.match(/^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*$/);
  if (!match) return null;

  const score = Number(match[1]);
  const max = Number(match[2]);
  if (!Number.isFinite(score) || !Number.isFinite(max) || max <= 0) return null;

  return { score, max };
}
