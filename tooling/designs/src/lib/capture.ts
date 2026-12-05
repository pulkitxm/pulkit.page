import process from "node:process";
import { chromium } from "playwright";

export const viewport = { width: 1440, height: 900 };
const fixedTime = new Date("2026-01-01T09:00:00Z");
const loadDelay = 2500;
const scriptTime = 8000;

export async function captureScreenshot(url: string): Promise<Buffer> {
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE || undefined,
  });
  try {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      colorScheme: "dark",
      reducedMotion: "no-preference",
      locale: "en-US",
      timezoneId: "UTC",
    });
    const origin = new URL(url).origin;
    await context.route(
      (target) => target.origin !== origin,
      (route) => route.abort(),
    );
    await context.addInitScript(() => {
      let seed = 42;
      Math.random = () => {
        seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
        return seed / 2_147_483_648;
      };
    });
    const page = await context.newPage();
    await page.clock.install({ time: fixedTime });
    await page.clock.pauseAt(fixedTime);
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(loadDelay);
    await page.clock.runFor(scriptTime);
    await page.evaluate(() => {
      for (const animation of document.getAnimations()) {
        const end = animation.effect?.getComputedTiming().endTime;
        if (end === undefined || end === Number.POSITIVE_INFINITY) {
          animation.currentTime = 0;
          animation.pause();
        } else {
          animation.finish();
        }
      }
    });
    await page.waitForTimeout(300);
    return await page.screenshot({ animations: "disabled", caret: "hide" });
  } finally {
    await browser.close();
  }
}
