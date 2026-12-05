import { expect, test } from "bun:test";
import sharp from "sharp";
import { differsVisibly, encodeScreenshot } from "./compare.ts";

function canvas(paint: (data: Buffer) => void): Promise<Buffer> {
  const data = Buffer.alloc(200 * 100 * 3, 40);
  paint(data);
  return sharp(data, { raw: { width: 200, height: 100, channels: 3 } })
    .png()
    .toBuffer();
}

test("identical and near-identical captures keep the previous screenshot", async () => {
  const base = await encodeScreenshot(await canvas(() => {}));
  expect(await differsVisibly(base, base)).toBe(false);
  const faint = await encodeScreenshot(await canvas((data) => data.fill(46, 0, 600)));
  expect(await differsVisibly(base, faint)).toBe(false);
});

test("a visible change or a new size replaces the screenshot", async () => {
  const base = await encodeScreenshot(await canvas(() => {}));
  const changed = await encodeScreenshot(await canvas((data) => data.fill(250, 0, 30_000)));
  expect(await differsVisibly(base, changed)).toBe(true);
  const resized = await sharp(base).resize(100, 50).webp().toBuffer();
  expect(await differsVisibly(base, resized)).toBe(true);
});
