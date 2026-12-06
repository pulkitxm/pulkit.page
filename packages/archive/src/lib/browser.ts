import process from "node:process";
import { type Browser, chromium } from "playwright";

export function launchBrowser(): Promise<Browser> {
  return chromium.launch({
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE || undefined,
  });
}
