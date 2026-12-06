import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { repositoryRoot } from "@pulkit/shared/repository";
import { parse } from "yaml";

interface WorkflowJob {
  uses?: string;
  with?: Record<string, string>;
  permissions?: Record<string, string>;
  needs?: string | string[];
  if?: string;
}

function job(jobs: Record<string, WorkflowJob>, id: string): WorkflowJob {
  const found = jobs[id];
  if (!found) {
    throw new Error(`Missing workflow job ${id}`);
  }
  return found;
}

test("design refreshes commit changed captures through Pukbot and verify the published revision", () => {
  const source = readFileSync(join(repositoryRoot, ".github/workflows/designs.yml"), "utf8");
  const { jobs }: { jobs: Record<string, WorkflowJob> } = parse(source);
  expect(source).toMatch(/GH_TOKEN: \$\{\{ github.token \}\}/);
  expect(source).toContain('"$RUNNER_TEMP/pukbot" commit create');
  expect(source).toContain("bun run designs:capture");
  expect(source).not.toMatch(/git (?:commit|push)/);
  expect(job(jobs, "capture").permissions?.contents).toBe("write");
  const downstream = job(jobs, "verify");
  expect(downstream.needs).toBe("capture");
  expect(downstream.if).toBe("needs.capture.outputs.changed == 'true'");
  expect(downstream.uses).toBe("./.github/workflows/ci.yml");
  expect(downstream.with?.revision).toMatch(/^\$\{\{ needs.capture.outputs.revision \}\}$/);
});
