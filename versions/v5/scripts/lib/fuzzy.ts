export interface SearchItem {
  id: string;
  title: string;
  description: string;
  category: string;
  possibleQueries?: string[];
}

interface Key {
  name: "title" | "possibleQueries" | "description" | "category";
  weight: number;
}

const rawKeys: Key[] = [
  { name: "title", weight: 5 },
  { name: "possibleQueries", weight: 3 },
  { name: "description", weight: 0.3 },
  { name: "category", weight: 0.1 },
];
const totalWeight = rawKeys.reduce((sum, key) => sum + key.weight, 0);
const keys = rawKeys.map((key) => ({ ...key, weight: key.weight / totalWeight }));
const threshold = 0.35;
const distance = 50;

function fieldNorm(value: string): number {
  const tokens = value.match(/[^ ]+/g)?.length ?? 1;
  return Math.round((1 / Math.sqrt(tokens)) * 1000) / 1000;
}

function score(
  pattern: string,
  errors: number,
  current: number,
  expected: number,
  span = distance,
): number {
  return errors / pattern.length + Math.abs(expected - current) / span;
}

function alphabet(pattern: string): Map<string, number> {
  const mask = new Map<string, number>();
  const length = pattern.length;
  for (let i = 0; i < length; i += 1) {
    const char = pattern.charAt(i);
    mask.set(char, (mask.get(char) ?? 0) | (1 << (length - i - 1)));
  }
  return mask;
}

function bitap(
  text: string,
  pattern: string,
  cutoff = threshold,
  span = distance,
): number | undefined {
  const patternLength = pattern.length;
  const textLength = text.length;
  const expected = 0;
  const masks = alphabet(pattern);
  let limit = cutoff;
  let best = expected;
  let index = text.indexOf(pattern, best);
  while (index > -1) {
    limit = Math.min(score(pattern, 0, index, expected, span), limit);
    best = index + patternLength;
    index = text.indexOf(pattern, best);
  }
  best = -1;
  let previous: number[] = [];
  let finalScore = 1;
  let binMax = patternLength + textLength;
  const mask = 1 << (patternLength - 1);
  for (let i = 0; i < patternLength; i += 1) {
    let binMin = 0;
    let binMid = binMax;
    while (binMin < binMid) {
      if (score(pattern, i, expected + binMid, expected, span) <= limit) {
        binMin = binMid;
      } else {
        binMax = binMid;
      }
      binMid = Math.floor((binMax - binMin) / 2 + binMin);
    }
    binMax = binMid;
    let start = Math.max(1, expected - binMid + 1);
    const finish = Math.min(expected + binMid, textLength) + patternLength;
    const bits: number[] = new Array(finish + 2).fill(0);
    bits[finish + 1] = (1 << i) - 1;
    for (let j = finish; j >= start; j -= 1) {
      const location = j - 1;
      const charMatch = masks.get(text.charAt(location)) ?? 0;
      bits[j] = (((bits[j + 1] ?? 0) << 1) | 1) & charMatch;
      if (i) {
        bits[j] =
          (bits[j] ?? 0) |
          ((((previous[j + 1] ?? 0) | (previous[j] ?? 0)) << 1) | 1 | (previous[j + 1] ?? 0));
      }
      if ((bits[j] ?? 0) & mask) {
        finalScore = score(pattern, i, location, expected, span);
        if (finalScore <= limit) {
          limit = finalScore;
          best = location;
          if (best <= expected) {
            break;
          }
          start = Math.max(1, 2 * expected - best);
        }
      }
    }
    if (score(pattern, i + 1, expected, expected, span) > limit) {
      break;
    }
    previous = bits;
  }
  return best >= 0 ? Math.max(0.001, finalScore) : undefined;
}

function searchIn(
  text: string,
  pattern: string,
  cutoff = threshold,
  span = distance,
): number | undefined {
  const lower = text.toLowerCase();
  if (lower === pattern) {
    return 0;
  }
  if (pattern.length <= 32) {
    return bitap(lower, pattern, cutoff, span);
  }
  const chunks: string[] = [];
  for (let i = 0; i < pattern.length; i += 32) {
    chunks.push(pattern.slice(i, i + 32));
  }
  let total = 0;
  let matched = false;
  for (const chunk of chunks) {
    const result = bitap(lower, chunk, cutoff, span);
    if (result === undefined) {
      total += 1;
    } else {
      matched = true;
      total += result;
    }
  }
  return matched ? total / chunks.length : undefined;
}

function fuzzyScore(item: SearchItem, pattern: string): number | undefined {
  let total = 1;
  let matched = false;
  for (const key of keys) {
    const raw = item[key.name];
    const values = Array.isArray(raw) ? raw : [raw ?? ""];
    for (const value of values) {
      const result = searchIn(value, pattern);
      if (result !== undefined) {
        matched = true;
        const base = result === 0 ? Number.EPSILON : result;
        total *= base ** (key.weight * fieldNorm(value));
      }
    }
  }
  return matched ? total : undefined;
}

export function fuzzyIncludes(
  text: string,
  pattern: string,
  cutoff: number,
  span: number,
): boolean {
  return searchIn(text, pattern.toLowerCase(), cutoff, span) !== undefined;
}

export function searchContent<T extends SearchItem>(query: string, items: T[]): T[] {
  const normalized = query.toLowerCase().trim();
  if (!normalized) {
    return items;
  }
  const exact: T[] = [];
  const scored: Array<{ item: T; score: number; index: number }> = [];
  const pattern = query.toLowerCase();
  for (const [index, item] of items.entries()) {
    const queries = item.possibleQueries?.map((q) => q.toLowerCase()) ?? [];
    if (item.title.toLowerCase() === normalized || queries.includes(normalized)) {
      exact.push(item);
      continue;
    }
    const result = fuzzyScore(item, pattern);
    if (result !== undefined) {
      scored.push({ item, score: result, index });
    }
  }
  scored.sort((a, b) => (a.score === b.score ? a.index - b.index : a.score - b.score));
  return [...exact, ...scored.map((entry) => entry.item)];
}
