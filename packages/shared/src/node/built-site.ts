import { relative, sep } from "node:path";
import { pageRoute } from "../content/page-routes.ts";
import { walkFiles } from "./files.ts";

export const developmentOutput = /^dev-[0-9]+$/;

export function developmentOutputName(port: string): string {
  return `dev-${port}`;
}

export function builtFiles(root: string): string[] {
  return walkFiles(
    root,
    (entry, directory) => directory === root && developmentOutput.test(entry.name),
  );
}

export function builtRoutes(root: string): string[] {
  return walkFiles(
    root,
    (entry) =>
      entry.isDirectory() && (entry.name === "assets" || developmentOutput.test(entry.name)),
  )
    .map((file) => relative(root, file).split(sep).join("/"))
    .filter(
      (file) => file.endsWith(".html") && !file.endsWith("/index.html") && file !== "404.html",
    )
    .map(pageRoute);
}
