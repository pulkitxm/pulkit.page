import type { Drawings } from "../lib/sketch.ts";
import { asyncProcessing } from "./async-processing.ts";
import { bigDataTools } from "./big-data-tools.ts";
import { caching } from "./caching.ts";
import { circuitBreakers } from "./circuit-breakers.ts";
import { communicationProtocols } from "./communication-protocols.ts";
import { consistentHashing } from "./consistent-hashing.ts";
import { databaseScaling } from "./database-scaling.ts";
import { highAvailability } from "./high-availability.ts";
import { loadBalancers } from "./load-balancers.ts";
import { nonRelationalDatabases } from "./non-relational-databases.ts";
import { rateLimiting } from "./rate-limiting.ts";
import { gpuMotion, mcpServer, serverSentEvents, transactions } from "./single-graphics.ts";
import { virtualizedList } from "./virtualized-list.ts";

export const posts: Readonly<Record<string, Drawings>> = {
  "async-processing": asyncProcessing,
  "big-data-tools": bigDataTools,
  caching,
  "circuit-breakers": circuitBreakers,
  "communication-protocols": communicationProtocols,
  "consistent-hashing": consistentHashing,
  "database-scaling": databaseScaling,
  "db-transaction-internals": transactions,
  "high-availability": highAvailability,
  "load-balancers": loadBalancers,
  "mcp-server-that-writes-itself": mcpServer,
  "non-relational-databases": nonRelationalDatabases,
  "offloading-motion-to-the-gpu": gpuMotion,
  "rate-limiting": rateLimiting,
  "server-sent-events-with-fastapi": serverSentEvents,
  "virtualized-list": virtualizedList,
};
