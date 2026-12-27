import { join } from "node:path";
import { repositoryRoot } from "@pulkit/shared/repository";

export const mounts = [
  {
    path: "assets/project-previews",
    source: join(repositoryRoot, "apps/page/assets/project-previews"),
  },
  { path: "assets/content", source: join(repositoryRoot, "apps/blog/assets/content") },
  { path: "assets/content", source: join(repositoryRoot, "packages/theme/assets/content") },
  { path: "assets", source: join(repositoryRoot, "apps/worlds/assets") },
];
