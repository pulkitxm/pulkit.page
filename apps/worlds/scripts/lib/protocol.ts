import type { Cloud } from "./voxel/extract.ts";
import type { IslandId } from "./voxel/islands/index.ts";

export interface WorldRequest {
  id: IslandId;
}

export interface WorldReply {
  id: IslandId;
  full: Cloud;
  half: Cloud;
}
