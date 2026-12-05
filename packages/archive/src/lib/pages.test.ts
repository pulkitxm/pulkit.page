import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { discoverPages, pageFor, renderPage } from "./pages.ts";

function fixture(run: (root: string) => void): void {
  const root = mkdtempSync(join(tmpdir(), "archive-pages-"));
  try {
    mkdirSync(join(root, "pages/exp"), { recursive: true });
    mkdirSync(join(root, "partials"), { recursive: true });
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("routes map page files to clean directory URLs", () => {
  expect(pageFor("index.html")).toEqual({ source: "index.html", route: "/", output: "index.html" });
  expect(pageFor("about.html").output).toBe("about/index.html");
  expect(pageFor("exp/index.html").route).toBe("/exp/");
  expect(pageFor("exp/acme.html").route).toBe("/exp/acme/");
  expect(pageFor("404.html")).toEqual({
    source: "404.html",
    route: "/404.html",
    output: "404.html",
  });
});

test("pages require a home page and render nested partials", () => {
  fixture((root) => {
    writeFileSync(join(root, "pages/about.html"), "<p>{{ > shell }}</p>\n");
    expect(() => discoverPages(root)).toThrow("Missing pages/index.html");
    writeFileSync(join(root, "pages/index.html"), "<main>{{ > shell }}</main>\n");
    writeFileSync(join(root, "partials/shell.html"), "<nav>{{ > link }}</nav>\n");
    writeFileSync(join(root, "partials/link.html"), '<a href="/">home</a>\n');
    const pages = discoverPages(root);
    expect(pages.map((page) => page.route)).toEqual(["/", "/about/"]);
    expect(renderPage(root, pages[0] ?? pageFor("index.html"))).toBe(
      '<main><nav><a href="/">home</a></nav></main>\n',
    );
  });
});

test("rendering rejects missing, circular and unknown placeholders", () => {
  fixture((root) => {
    writeFileSync(join(root, "pages/index.html"), "{{ > loop }}\n");
    writeFileSync(join(root, "partials/loop.html"), "{{ > loop }}\n");
    expect(() => renderPage(root, pageFor("index.html"))).toThrow("Circular partial");
    writeFileSync(join(root, "pages/index.html"), "{{ > absent }}\n");
    expect(() => renderPage(root, pageFor("index.html"))).toThrow("Missing partial");
    writeFileSync(join(root, "pages/index.html"), "{{ title }}\n");
    expect(() => renderPage(root, pageFor("index.html"))).toThrow("unknown placeholder");
  });
});
