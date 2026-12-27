import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { usagePath, usageSchema } from "./lib/usage-schema.ts";

const totals = z.object({ tokens: z.number().nonnegative() });
const modelsSchema = z.array(z.object({ model: z.string(), totals }));
const daysSchema = z.array(z.object({ date: z.string(), totals }));
const billion = 1_000_000_000;
const shown = 9;

function nameOf(model: string): string {
  const plain = model
    .replace(/^\[\w+\] /, "")
    .replace(/-(?:low|medium|high|xhigh|max|fast|thinking|preview|\d{8})\b/g, "");
  const claude =
    /^claude-(?:(opus|sonnet|haiku|fable)-)?([\d-]+)(?:-(opus|sonnet|haiku|fable))?$/.exec(
      plain.replaceAll(".", "-"),
    );
  if (claude) {
    const family = claude[1] ?? claude[3] ?? "Claude";
    return `${family[0]?.toUpperCase()}${family.slice(1)} ${claude[2]?.replaceAll("-", ".")}`;
  }
  const gpt = /^gpt-([\d.]+)-?(\w*)/.exec(plain);
  if (gpt) {
    return `GPT-${gpt[1]} ${(gpt[2] ?? "").replace(/^./, (letter) => letter.toUpperCase())}`.trim();
  }
  const other = /^(grok|composer|gemini)-([\d.]+)/.exec(plain);
  return other
    ? `${other[1]?.replace(/^./, (letter) => letter.toUpperCase())} ${other[2]}`
    : "Other";
}

const models = modelsSchema.parse(
  await Bun.$`edith usage models --json --range all`.quiet().json(),
);
const days = daysSchema.parse(await Bun.$`edith usage daily --json --range all`.quiet().json());
const byName = new Map<string, number>();
for (const entry of models) {
  const name = nameOf(entry.model);
  byName.set(name, (byName.get(name) ?? 0) + entry.totals.tokens);
}
const byMonth = new Map<string, number>();
for (const { date, totals: day } of days) {
  const month = date.slice(0, 7);
  byMonth.set(month, (byMonth.get(month) ?? 0) + day.tokens);
}
const total = [...byName.values()].reduce((sum, tokens) => sum + tokens, 0);
const ranked = [...byName]
  .filter(([name]) => name !== "Other")
  .sort((left, right) => right[1] - left[1]);
const leading = ranked.slice(0, shown);
const rest = total - leading.reduce((sum, [, tokens]) => sum + tokens, 0);
const round = (value: number, digits: number) => Number(value.toFixed(digits));
const usage = usageSchema.parse({
  counted: days.at(-1)?.date,
  billions: round(total / billion, 1),
  models: [...leading, ["Everything else", rest] as const].map(([name, tokens]) => ({
    name,
    share: round((100 * tokens) / total, 1),
  })),
  months: [...byMonth]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([month, tokens]) => ({ month, billions: round(tokens / billion, 2) })),
});
writeFileSync(join(import.meta.dir, "..", usagePath), `${JSON.stringify(usage, null, 2)}\n`);
