import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { repositoryRoot } from "@pulkit/shared/repository";

const revision = "c".repeat(40);
const script = join(repositoryRoot, "tooling/checks/publish-version.sh");
type Invoke = (env?: Record<string, string>, version?: string) => ReturnType<typeof spawnSync>;

function fixture(run: (root: string, invoke: Invoke) => void): void {
  const root = mkdtempSync(join(tmpdir(), "version-publisher-"));
  const bin = join(root, "bin");
  const build = join(root, "build");
  mkdirSync(bin);
  mkdirSync(build);
  writeFileSync(join(build, "index.html"), "synthetic page\n");
  writeFileSync(join(build, ".nojekyll"), "");
  writeFileSync(join(build, "CNAME"), "v2.pulkit.page\n");
  const programs = {
    gh: `printf '%s\\n' "\${PUBLISH_CAN_PUSH:-true}"`,
    git: `case "$1" in
  diff) exit 1 ;;
  rev-parse) printf '%s\\n' "$SOURCE_REVISION" ;;
  ls-remote) printf '%s\\trefs/heads/gh-pages\\n' "\${PUBLISH_TARGET_HEAD:-$SOURCE_REVISION}" ;;
esac`,
    pukbot: `case "$*" in
  *--dry-run*) if [ "\${PUBLISH_DRYRUN_FAIL:-false}" = true ]; then exit 7; fi ;;
esac
printf '%s\\n' accepted`,
  };
  for (const [name, body] of Object.entries(programs)) {
    writeFileSync(
      join(bin, name),
      `#!/bin/sh\nset -eu\nprintf '%s %s\\n' '${name}' "$*" >> "$PUBLISH_TRACE"\n${body}\n`,
      { mode: 0o755 },
    );
  }
  try {
    run(root, (env = {}, version = "v2") =>
      spawnSync("sh", [script, version, build], {
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: `${bin}:${process.env.PATH ?? ""}`,
          GITHUB_EVENT_NAME: "workflow_dispatch",
          GITHUB_REF: "refs/heads/main",
          VERSION_PUBLISH_APPROVED: "true",
          GH_TOKEN: "synthetic-token",
          SOURCE_REVISION: revision,
          RUNNER_TEMP: root,
          PUKBOT_BIN: join(bin, "pukbot"),
          PUBLISH_TRACE: join(root, "trace"),
          ...env,
        },
      }),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("version publishing requires an approved manual dispatch and a valid version", () => {
  const rejected: Record<string, string>[] = [
    { GITHUB_EVENT_NAME: "push" },
    { VERSION_PUBLISH_APPROVED: "false" },
  ];
  for (const env of rejected) {
    fixture((_, invoke) => {
      const result = invoke(env);
      expect(result.status).toBe(1);
      expect(result.stderr?.toString()).toContain("manual dispatch");
    });
  }
  fixture((_, invoke) => {
    expect(invoke({}, "page").status).toBe(1);
  });
});

test("a missing publishing token skips the version with a warning and publishes nothing", () => {
  fixture((root, invoke) => {
    const result = invoke({ GH_TOKEN: "" });
    expect(result.status).toBe(0);
    expect(result.stdout?.toString()).toContain("::warning::VERSIONS_PUBLISH_TOKEN");
    expect(() => readFileSync(join(root, "trace"), "utf8")).toThrow();
  });
});

test("version publishing rejects wrong domains, workflow files, missing access and races", () => {
  fixture((root, invoke) => {
    writeFileSync(join(root, "build/CNAME"), "v3.pulkit.page\n");
    expect(invoke().status).toBe(1);
  });
  fixture((root, invoke) => {
    mkdirSync(join(root, "build/.github"));
    expect(invoke().status).toBe(1);
  });
  fixture((_, invoke) => {
    expect(invoke({ PUBLISH_CAN_PUSH: "false" }).stderr?.toString()).toContain("cannot write");
  });
  fixture((_, invoke) => {
    expect(invoke({ PUBLISH_TARGET_HEAD: "d".repeat(40) }).stderr?.toString()).toContain(
      "branch changed",
    );
  });
});

test("a verified version is published to its own repository after a Pukbot dry run", () => {
  fixture((root, invoke) => {
    expect(invoke().status).toBe(0);
    const trace = readFileSync(join(root, "trace"), "utf8");
    const commits = trace.split("\n").filter((line) => line.startsWith("pukbot commit create"));
    expect(commits).toHaveLength(2);
    expect(commits[0]).toContain("--dry-run");
    expect(commits[1]).toContain("--repo pulkitxm/v2.pulkit.page --branch gh-pages");
    expect(trace).not.toMatch(/git (?:commit|push)/);
  });
  fixture((_, invoke) => {
    expect(invoke({ PUBLISH_DRYRUN_FAIL: "true" }).status).toBe(7);
  });
});
