import type { WorldReply } from "./protocol.ts";
import type { IslandId } from "./voxel/islands/index.ts";

const waiting = new Map<IslandId, PromiseWithResolvers<WorldReply>>();
let worker: Worker | undefined;

function startWorker(): Worker {
  const started = new Worker("/scripts/world-worker.js", { type: "module" });
  started.addEventListener("message", (event: MessageEvent<WorldReply>) => {
    waiting.get(event.data.id)?.resolve(event.data);
  });
  return started;
}

export function loadWorld(id: IslandId): Promise<WorldReply> {
  const known = waiting.get(id);
  if (known) {
    return known.promise;
  }
  const pending = Promise.withResolvers<WorldReply>();
  waiting.set(id, pending);
  worker ??= startWorker();
  worker.postMessage({ id });
  return pending.promise;
}
