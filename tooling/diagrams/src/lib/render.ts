import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { repositoryRoot } from "@pulkit/shared/repository";
import { type Browser, chromium, type Page } from "playwright";
import { type Draw, Sketch } from "./sketch.ts";
import { canvas, theme } from "./theme.ts";

const fonts = join(repositoryRoot, "apps/worlds/assets/fonts");

interface Layout {
  width: number;
  height: number;
  problems: string[];
}

function face(family: string, file: string, weight: string): string {
  const data = readFileSync(join(fonts, file)).toString("base64");
  return `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight}}`;
}

function shell(): string {
  return `<!doctype html><style>${face("Geist", "geist.woff2", "100 900")}${face("Geist Pixel", "geist-pixel.woff2", "500")}
body{margin:0;background:${theme.ground}}svg{display:block}
.sans{font-family:"Geist"}.pixel{font-family:"Geist Pixel"}.mono{font-family:ui-monospace,"SF Mono",Menlo,monospace}</style><main></main>`;
}

function measure({
  heights,
  margin,
  width,
}: {
  heights: number[];
  margin: number;
  width: number;
}): Layout {
  type Area = { left: number; right: number; top: number; bottom: number };
  const svg = document.querySelector("svg");
  const art = document.querySelector<SVGGElement>("#art");
  if (!(svg && art)) {
    throw new Error("Nothing was drawn");
  }
  const problems: string[] = [];
  const area = (box: DOMRect, inset = 0): Area => ({
    left: box.x + inset,
    right: box.x + box.width - inset,
    top: box.y + inset,
    bottom: box.y + box.height - inset,
  });
  const meets = (one: Area, two: Area) =>
    one.left < two.right && two.left < one.right && one.top < two.bottom && two.top < one.bottom;
  const boxes = [...art.querySelectorAll<SVGRectElement>("[data-box]")].map((box) =>
    area(box.getBBox(), 1),
  );
  const wires = [...art.querySelectorAll<SVGGElement>("[data-wire]")].flatMap((wire) => {
    const points = (wire.dataset.wire ?? "").split(" ").map((pair) => pair.split(",").map(Number));
    return points.slice(1).map(([x = 0, y = 0], index) => {
      const [fromX = 0, fromY = 0] = points[index] ?? [];
      return {
        left: Math.min(x, fromX) - 1,
        right: Math.max(x, fromX) + 1,
        top: Math.min(y, fromY) - 1,
        bottom: Math.max(y, fromY) + 1,
        straight: x === fromX || y === fromY,
        length: Math.hypot(x - fromX, y - fromY),
      };
    });
  });
  const words = [...art.querySelectorAll<SVGTextElement>("text")].map((word) => ({
    area: area(word.getBBox(), 3),
    content: word.textContent ?? "",
    within: word.dataset.within?.split(" ").map(Number),
  }));
  for (const [index, word] of words.entries()) {
    if (word.within) {
      const [x = 0, y = 0, w = 0, h = 0] = word.within;
      if (
        word.area.left < x + 5 ||
        word.area.right > x + w - 5 ||
        word.area.top < y ||
        word.area.bottom > y + h
      ) {
        problems.push(`"${word.content}" does not fit its box`);
      }
    } else if (boxes.some((box) => meets(box, word.area))) {
      problems.push(`"${word.content}" touches a box`);
    }
    if (wires.some((wire) => wire.straight && meets(wire, word.area))) {
      problems.push(`"${word.content}" touches a connector`);
    }
    for (const other of words.slice(index + 1)) {
      if (meets(word.area, other.area)) {
        problems.push(`"${word.content}" touches "${other.content}"`);
      }
    }
  }
  if (wires.some((wire) => wire.straight && boxes.some((box) => meets(box, wire)))) {
    problems.push("A connector crosses a box");
  }
  if (wires.some((wire) => wire.length < 5)) {
    problems.push("A connector has a tiny jog");
  }
  const size = art.getBBox();
  const height = heights.find((candidate) => size.height <= candidate - margin * 2);
  if (size.width > width - margin * 2 + 1) {
    problems.push(`The drawing is ${Math.round(size.width)}px wide`);
  }
  if (!height) {
    problems.push(`The drawing is ${Math.round(size.height)}px tall`);
  }
  const canvasHeight = height ?? heights.at(-1) ?? 0;
  const left = Math.round(size.x + size.width / 2 - width / 2);
  const top = Math.round(size.y + size.height / 2 - canvasHeight / 2);
  svg.setAttribute("viewBox", `${left} ${top} ${width} ${canvasHeight}`);
  svg.setAttribute("height", String(canvasHeight));
  return { width, height: canvasHeight, problems };
}

const tile = 2048;

export class Studio {
  private readonly browser: Browser;
  private readonly page: Page;

  private constructor(browser: Browser, page: Page) {
    this.browser = browser;
    this.page = page;
  }

  static async open(): Promise<Studio> {
    const browser = await chromium.launch({
      args: [
        "--disable-gpu",
        "--disable-partial-raster",
        `--default-tile-width=${tile}`,
        `--default-tile-height=${tile}`,
      ],
      headless: true,
      ...(process.env.PLAYWRIGHT_CHANNEL && { channel: process.env.PLAYWRIGHT_CHANNEL }),
    });
    const page = await browser.newPage({
      deviceScaleFactor: canvas.scale,
      viewport: { width: canvas.width, height: Math.max(...canvas.heights) },
    });
    await page.setContent(shell());
    await page.evaluate(() => Promise.all([...document.fonts].map((font) => font.load())));
    const studio = new Studio(browser, page);
    await studio.render((sketch) => sketch.title(0, 0, "Warm up"));
    return studio;
  }

  async render(draw: Draw): Promise<{ png: Buffer; problems: string[] }> {
    const sketch = new Sketch();
    draw(sketch);
    await this.page.evaluate(
      ({ markup, width }) => {
        const main = document.querySelector("main");
        if (main) {
          main.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}"><g id="art">${markup}</g></svg>`;
        }
      },
      { markup: sketch.markup(), width: canvas.width },
    );
    const layout = await this.page.evaluate(measure, {
      heights: [...canvas.heights],
      margin: canvas.margin,
      width: canvas.width,
    });
    const png = await this.page.screenshot({
      clip: { x: 0, y: 0, width: layout.width, height: layout.height },
    });
    return { png, problems: layout.problems };
  }

  async close(): Promise<void> {
    await this.browser.close();
  }
}
