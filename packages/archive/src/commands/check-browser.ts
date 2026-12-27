import { join } from "node:path";
import process from "node:process";
import { builtRoutes } from "@pulkit/shared/built-site";
import { reportFailures } from "@pulkit/shared/failures";
import { launchBrowser } from "../lib/browser.ts";
import { serveDirectory } from "../lib/serve.ts";

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];
const root = process.cwd();
const dist = join(root, "dist");
const routes = builtRoutes(dist);
const server = serveDirectory(dist, 0, false);
const browser = await launchBrowser();
const failures: string[] = [];
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport, reducedMotion: "no-preference" });
    await context.route(/^(?:https?|wss?):\/\/(?!127\.0\.0\.1:)/, (route) => {
      if (new URL(route.request().url()).hostname.endsWith(".posthog.com")) {
        return route.fulfill({ status: 204 });
      }
      failures.push(`${viewport.name}: external request ${route.request().url()}`);
      return route.abort();
    });
    const queue = [...routes];
    const worker = async () => {
      for (let route = queue.shift(); route !== undefined; route = queue.shift()) {
        const page = await context.newPage();
        const scope = `${viewport.name} ${route}`;
        page.on("pageerror", (error) => failures.push(`${scope}: ${error.message}`));
        page.on("console", (message) => {
          if (message.type() === "error") {
            failures.push(`${scope}: console error ${message.text()}`);
          }
        });
        page.on("response", (reply) => {
          if (reply.status() >= 400) {
            failures.push(`${scope}: ${reply.status()} ${reply.url()}`);
          }
        });
        const response = await page.goto(`${server.url}${route}`, { waitUntil: "load" });
        if (response?.status() !== 200) {
          failures.push(`${scope}: status ${response?.status()}`);
        }
        await page.waitForTimeout(1500);
        await page.close();
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    await context.close();
  }
} finally {
  await browser.close();
  await server.stop();
}
reportFailures(
  [...new Set(failures)],
  `Loaded ${routes.length} routes at ${viewports.length} viewports without errors`,
);
