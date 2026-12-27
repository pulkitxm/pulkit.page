import { readFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve } from "node:path";
import process from "node:process";
import { builtFiles } from "@pulkit/shared/built-site";
import { errorMessage, reportFailures } from "@pulkit/shared/failures";
import { unescapeHtml } from "@pulkit/shared/html";
import { hasTrailingSlash } from "@pulkit/shared/page-routes";
import { stylesheetClasses } from "../lib/mangle-classes.ts";

const root = resolve(process.argv[2] ?? "dist");
const failures: string[] = [];

function references(file: string, text: string): string[] {
  const values: string[] = [];
  if ([".htm", ".html"].includes(extname(file))) {
    for (const [, value = ""] of text.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)) {
      values.push(value);
    }
  }
  if (extname(file) === ".css") {
    for (const [, value = ""] of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      values.push(value);
    }
  }
  return values;
}

function localTarget(file: string, value: string): string | null {
  if (value.startsWith("#")) {
    return null;
  }
  if (/^(?:[a-z]+:)?\/\//i.test(value)) {
    return null;
  }
  if (/^(data|mailto|tel):/i.test(value)) {
    return null;
  }
  if (/^javascript:/i.test(value)) {
    throw new Error(`${file}: unsafe URL ${value}`);
  }
  const clean = value.split(/[?#]/, 1)[0];
  if (!clean) {
    return null;
  }
  if (hasTrailingSlash(clean)) {
    throw new Error(`${file}: link has a trailing slash: ${value}`);
  }
  const base = value.startsWith("/") ? root : dirname(file);
  const target = resolve(base, clean.replace(/^\//, ""));
  if (target !== root && !target.startsWith(`${root}/`)) {
    throw new Error(`${file}: path escapes build root: ${value}`);
  }
  return normalize(target);
}

const files = builtFiles(root);
const definedClasses = new Set(
  files
    .filter((file) => extname(file) === ".css")
    .flatMap((file) => [...stylesheetClasses(readFileSync(file, "utf8"), file)]),
);
for (const file of files) {
  if (![".css", ".htm", ".html"].includes(extname(file))) {
    continue;
  }
  const text = readFileSync(file, "utf8");
  for (const [, attribute = "", value = ""] of text.matchAll(/\s(data-[\w-]+-class)="([^"]*)"/g)) {
    for (const token of value.split(/\s+/).filter(Boolean)) {
      if (!definedClasses.has(unescapeHtml(token))) {
        failures.push(`${file}: ${attribute} uses ${token}, which no stylesheet defines`);
      }
    }
  }
  for (const value of references(file, text)) {
    let target: string | null;
    try {
      target = localTarget(file, value);
    } catch (error) {
      failures.push(errorMessage(error));
      continue;
    }
    if (!target) {
      continue;
    }
    const candidates = target === root ? [join(root, "index.html")] : [target, `${target}.html`];
    if (!candidates.some((candidate) => files.includes(candidate))) {
      failures.push(`${file}: unresolved local reference ${value}`);
    }
  }
}

reportFailures(failures, `validated local references across ${files.length} build files`);
