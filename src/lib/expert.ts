export type Expert = {
  name: string;
  email: string;
  field: string;
  specialty: string;
  years: number;
  rate: number;
  hoursPerWeek: number;
  id: string;
  since: string;
  tier: "Associate" | "Senior" | "Principal";
};

export const FIELDS = [
  "Medicine",
  "Law",
  "Finance",
  "Software",
  "Biology",
  "Physics",
  "Policy",
  "Design",
] as const;

export const DEFAULT_EXPERT: Expert = {
  name: "Ada Okafor",
  email: "ada@example.com",
  field: "Medicine",
  specialty: "Cardiology",
  years: 12,
  rate: 240,
  hoursPerWeek: 8,
  id: "TX-0412-2291",
  since: "06.12.26",
  tier: "Principal",
};

export function tierFor(years: number): Expert["tier"] {
  if (years >= 10) return "Principal";
  if (years >= 5) return "Senior";
  return "Associate";
}

/** Deterministic ID from a name so the card feels "minted" for the person. */
export function idFor(seed: string): string {
  let h = 2166136261;
  for (const c of seed.toLowerCase()) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const n = Math.abs(h);
  const a = String(n % 10000).padStart(4, "0");
  const b = String(Math.floor(n / 10000) % 10000).padStart(4, "0");
  return `TX-${a}-${b}`;
}

/** Bit pattern for barcode / matrix visuals derived from the ID. */
export function bitsFor(seed: string, count: number): boolean[] {
  let h = 7;
  const out: boolean[] = [];
  for (let i = 0; i < count; i++) {
    const c = seed.charCodeAt(i % Math.max(seed.length, 1)) || 31;
    h = (Math.imul(h, 31) + c + i * 17) >>> 0;
    out.push(((h >>> 7) & 3) !== 0);
  }
  return out;
}
