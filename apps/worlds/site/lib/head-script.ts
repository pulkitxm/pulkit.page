import { join } from "node:path";

const result = await Bun.build({
  entrypoints: [join(import.meta.dir, "../../scripts/head.ts")],
  minify: true,
  target: "browser",
  format: "iife",
});
if (!result.success || !result.outputs[0]) {
  throw new AggregateError(result.logs, "Failed to bundle the head script");
}

export const headScript = (await result.outputs[0].text()).trim();
