import { existsSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import process from "node:process";
import { reportFailures } from "@pulkit/shared/failures";
import { walkFiles } from "@pulkit/shared/files";

const dist = join(process.cwd(), "dist");
const attribute = /\s(?:href|src|poster|data-src)="([^"]*)"/g;
const sourceSet = /\ssrcset="([^"]*)"/g;
const cssUrl = /url\(\s*["']?([^"')]+)["']?\s*\)/g;
const external = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

function localTarget(file: string, reference: string): string | undefined {
  const value = reference.trim();
  if (value === "" || external.test(value)) {
    return undefined;
  }
  const path = decodeURIComponent(value.split(/[?#]/)[0] ?? "");
  if (path === "") {
    return undefined;
  }
  const base = path.startsWith("/") ? dist : join(file, "..");
  const target = join(base, path);
  return path === "/" ? join(target, "index.html") : target;
}

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

function references(file: string, text: string): string[] {
  if (file.endsWith(".css")) {
    return [...text.matchAll(cssUrl)].map((match) => match[1] ?? "");
  }
  return [
    ...[...text.matchAll(attribute)].map((match) => match[1] ?? ""),
    ...[...text.matchAll(sourceSet)].flatMap((match) =>
      (match[1] ?? "").split(",").map((candidate) => candidate.trim().split(/\s+/)[0] ?? ""),
    ),
  ];
}

if (!existsSync(join(dist, "index.html"))) {
  reportFailures(["dist/index.html is missing; build the site first"], "");
}
const failures: string[] = [];
const files = walkFiles(dist).filter((file) => /\.(?:html|css)$/.test(file));
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const reference of references(file, text)) {
    const target = localTarget(file, reference);
    if (target?.endsWith("/")) {
      failures.push(`${relative(dist, file)}: link has a trailing slash ${reference}`);
    } else if (target && !(existsSync(`${target}.html`) || isFile(target))) {
      failures.push(`${relative(dist, file)}: missing local reference ${reference}`);
    }
  }
}
reportFailures(failures, `Resolved local references in ${files.length} built files`);
