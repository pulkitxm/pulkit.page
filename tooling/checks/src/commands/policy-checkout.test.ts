import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { repositoryRoot } from "@pulkit/shared/repository";
import { parse } from "yaml";

interface Workflow {
  jobs: Record<string, { steps?: { uses?: string; with?: Record<string, unknown> }[] }>;
}

test.each(["ci.yml", "site-ci.yml"])(
  "a checkout that hangs in %s is stopped and tried again",
  (name) => {
    const file = join(repositoryRoot, ".github/workflows", name);
    const { jobs } = parse(readFileSync(file, "utf8")) as Workflow;
    const checkouts = Object.values(jobs)
      .map(({ steps = [] }) => steps.filter((step) => step.uses?.startsWith("actions/checkout@")))
      .filter((steps) => steps.length > 0);
    expect(checkouts.length).toBeGreaterThan(0);
    for (const steps of checkouts) {
      const [first, second] = steps;
      expect(steps).toHaveLength(2);
      expect(first).toMatchObject({
        id: "checkout",
        "timeout-minutes": 2,
        "continue-on-error": true,
      });
      expect(second).toMatchObject({
        if: expect.stringMatching(/steps\.checkout\.outcome == 'failure'$/),
        "timeout-minutes": 2,
        with: first?.with,
      });
      expect(second).not.toHaveProperty("continue-on-error");
    }
  },
);
