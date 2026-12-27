import type { WorldReply, WorldRequest } from "./lib/protocol.ts";
import { extract } from "./lib/voxel/extract.ts";
import { islands } from "./lib/voxel/islands/index.ts";

addEventListener("message", (event: MessageEvent<WorldRequest>) => {
  const grid = islands[event.data.id]();
  const reply: WorldReply = { id: event.data.id, full: extract(grid, 1), half: extract(grid, 2) };
  postMessage(reply, { transfer: [reply.full.data.buffer, reply.half.data.buffer] });
});
