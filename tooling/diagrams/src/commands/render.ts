import process from "node:process";
import { reportFailures } from "@pulkit/shared/failures";
import { outputPath, publish } from "../lib/output.ts";
import { Studio } from "../lib/render.ts";
import { posts } from "../posts/index.ts";

const requested = process.argv.slice(2);
const wanted = Object.entries(posts)
  .flatMap(([post, drawings]) =>
    Object.entries(drawings).map(([name, drawing]) => ({ post, name, drawing })),
  )
  .filter(
    ({ post, name }) =>
      requested.length === 0 || requested.includes(post) || requested.includes(`${post}/${name}`),
  );
if (wanted.length === 0) {
  throw new Error(`No diagram matches ${requested.join(", ")}`);
}

const failures: string[] = [];
const studio = await Studio.open();
try {
  for (const { post, name, drawing } of wanted) {
    const { bytes, problems } = await publish(studio, post, name, drawing);
    failures.push(...problems.map((problem) => `${post}/${name}: ${problem}`));
    if (problems.length === 0) {
      console.log(`${outputPath(post, name)} (${Math.round(bytes / 1024)} KiB)`);
    }
  }
} finally {
  await studio.close();
}
reportFailures(failures, `Rendered ${wanted.length} diagrams`);
