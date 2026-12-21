import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { repositoryRoot } from "@pulkit/shared/repository";
import { parse } from "yaml";

interface WorkflowJob {
  uses?: string;
  with?: Record<string, string>;
  outputs?: Record<string, string>;
  permissions?: Record<string, string>;
  needs?: string | string[];
  if?: string;
  steps?: { id?: string; run?: string; "continue-on-error"?: boolean }[];
}

const source = readFileSync(join(repositoryRoot, ".github/workflows/guestbook.yml"), "utf8");
const { jobs }: { jobs: Record<string, WorkflowJob> } = parse(source);

function job(id: string): WorkflowJob {
  const found = jobs[id];
  if (!found) {
    throw new Error(`Missing workflow job ${id}`);
  }
  return found;
}

test("guestbook publishing uses Pukbot and the automatic token", () => {
  expect(source).not.toContain("GUESTBOOK_PUBLISH_TOKEN");
  expect(source).toMatch(/GH_TOKEN: \$\{\{ github.token \}\}/);
  expect(source).toContain('"$RUNNER_TEMP/pukbot" commit create');
  expect(source).not.toMatch(/git (?:commit|push)/);
  expect(job("sync").permissions?.contents).toBe("write");
});

test("every guestbook run deploys main until CI records it as live", () => {
  const sync = job("sync");
  expect(sync.permissions).toMatchObject({ checks: "read", actions: "read" });
  expect(sync.outputs?.revision).toMatch(/^\$\{\{ steps.deployment.outputs.revision \}\}$/);
  const check = sync.steps?.find((step) => step.id === "deployment")?.run ?? "";
  expect(check).toContain("check_name=Deployed");
  expect(check).toContain("actions/workflows/ci.yml/runs?head_sha=");
  const downstream = job("verify-and-deploy");
  expect(downstream.needs).toBe("sync");
  expect(downstream.if).toBe("needs.sync.outputs.deploy == 'true'");
  expect(downstream.uses).toBe("./.github/workflows/ci.yml");
  expect(downstream.with?.revision).toMatch(/^\$\{\{ needs.sync.outputs.revision \}\}$/);
});

test("an unreadable source still publishes the rest and fails the run", () => {
  const sync = job("sync");
  const importStep = sync.steps?.find((step) => step.id === "import");
  expect(importStep?.["continue-on-error"]).toBe(true);
  expect(sync.outputs?.import).toMatch(/^\$\{\{ steps.import.outcome \}\}$/);
  const report = job("report");
  expect(report.needs).toEqual(["sync", "verify-and-deploy"]);
  expect(report.if).toBe("!cancelled() && needs.sync.outputs.import == 'failure'");
  expect(report.steps?.[0]?.run).toContain("exit 1");
});
