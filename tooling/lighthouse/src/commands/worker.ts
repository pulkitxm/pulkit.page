import { writeFileSync } from "node:fs";
import process from "node:process";
import { errorMessage } from "@pulkit/shared/failures";
import { launch } from "chrome-launcher";
import type { Flags } from "lighthouse";
import lighthouse, { desktopConfig } from "lighthouse";
import type { AuditJob, WorkerReply } from "../lib/audit.ts";
import { isAuditJob } from "../lib/audit.ts";

const logLevels = ["silent", "error", "warn", "info", "verbose"] as const;
const logLevel: Flags["logLevel"] =
  logLevels.find((level) => level === process.env.LIGHTHOUSE_LOG) ?? "error";
const chrome = await launch({
  chromeFlags: ["--headless=new", "--no-sandbox", "--enable-automation"],
});

function reply(message: WorkerReply): void {
  process.send?.(message);
}

function run(url: string, { formFactor, categories }: AuditJob) {
  return lighthouse(
    url,
    { port: chrome.port, output: "html", logLevel, onlyCategories: categories },
    formFactor === "desktop" ? desktopConfig : undefined,
  );
}

let warm = false;
async function audit(job: AuditJob): Promise<void> {
  const { url, formFactor, reportPath } = job;
  try {
    if (!warm) {
      await run(new URL("/", url).href, job);
      warm = true;
    }
    const result = await run(url, job);
    if (!result) {
      throw new Error(`Lighthouse returned no result for ${url}`);
    }
    writeFileSync(reportPath, [result.report].flat().join(""));
    reply({ lhr: result.lhr });
  } catch (error) {
    reply({ error: `${url} ${formFactor}: ${errorMessage(error)}` });
  }
}

process.on("message", async (message: unknown) => {
  if (isAuditJob(message)) {
    await audit(message);
  }
});

let shuttingDown = false;
async function shutdown(code: number): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  try {
    await chrome.kill();
  } finally {
    process.exit(code);
  }
}

process.once("disconnect", () => shutdown(0));
process.once("uncaughtException", (error) => {
  console.error(errorMessage(error));
  void shutdown(1);
});
process.once("unhandledRejection", (error) => {
  console.error(errorMessage(error));
  void shutdown(1);
});

reply({ ready: true });
