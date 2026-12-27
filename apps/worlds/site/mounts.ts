import { existsSync } from "node:fs";
import { join } from "node:path";
import { repositoryRoot } from "@pulkit/shared/repository";

export const mounts = [
  {
    path: "assets/project-previews",
    source: join(repositoryRoot, "apps/page/assets/project-previews"),
  },
  { path: "assets/content", source: join(repositoryRoot, "apps/page/assets/content") },
  { path: "assets/exp", source: join(repositoryRoot, "apps/page/assets/exp") },
  { path: "assets/guestbook", source: join(repositoryRoot, "apps/page/assets/guestbook") },
  { path: "assets/content", source: join(repositoryRoot, "apps/blog/assets/content") },
  { path: "assets/content", source: join(repositoryRoot, "packages/theme/assets/content") },
  { path: "assets", source: join(repositoryRoot, "apps/worlds/assets") },
];

export function locate(image: string): string {
  const path = image.slice(1);
  const file = mounts
    .filter((entry) => path.startsWith(`${entry.path}/`))
    .map((entry) => join(entry.source, path.slice(entry.path.length + 1)))
    .find((candidate) => existsSync(candidate));
  if (!file) {
    throw new Error(`No folder serves ${image}`);
  }
  return file;
}
