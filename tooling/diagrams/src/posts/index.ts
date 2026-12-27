import type { Drawings } from "../lib/sketch.ts";
import { asyncProcessing } from "./async-processing.ts";
import { bigDataTools } from "./big-data-tools.ts";
import { caching } from "./caching.ts";
import { circuitBreakers } from "./circuit-breakers.ts";
import { communicationProtocols } from "./communication-protocols.ts";
import { consistentHashing } from "./consistent-hashing.ts";
import { databaseScaling } from "./database-scaling.ts";
import { highAvailability } from "./high-availability.ts";
import { asyncInline } from "./inline/async-processing.ts";
import { bloomFilters } from "./inline/bloom-filters.ts";
import { cachingInline } from "./inline/caching.ts";
import { circuitInline } from "./inline/circuit-breakers.ts";
import { hashingInline } from "./inline/consistent-hashing.ts";
import { scalingInline } from "./inline/database-scaling.ts";
import { availabilityInline } from "./inline/high-availability.ts";
import { balancersInline } from "./inline/load-balancers.ts";
import {
  cookieSync,
  cronJobs,
  graphInline,
  mcpInline,
  motionPsychology,
  partialClones,
  protocolsInline,
  smoothScroll,
  worktrees,
} from "./inline/web.ts";
import { loadBalancers } from "./load-balancers.ts";
import { nonRelationalDatabases } from "./non-relational-databases.ts";
import { rateLimiting } from "./rate-limiting.ts";
import { gpuMotion, mcpServer, serverSentEvents, transactions } from "./single-graphics.ts";
import { virtualizedList } from "./virtualized-list.ts";

export const posts: Readonly<Record<string, Drawings>> = {
  "async-processing": { ...asyncProcessing, ...asyncInline },
  "big-data-tools": bigDataTools,
  "bloom-filters": bloomFilters,
  caching: { ...caching, ...cachingInline },
  "circuit-breakers": { ...circuitBreakers, ...circuitInline },
  "communication-protocols": { ...communicationProtocols, ...protocolsInline },
  "consistent-hashing": { ...consistentHashing, ...hashingInline },
  "cookie-sync-pattern": cookieSync,
  "cron-jobs-with-bullmq": cronJobs,
  "database-scaling": { ...scalingInline, ...databaseScaling },
  "db-transaction-internals": transactions,
  "git-partial-clones": partialClones,
  "git-worktrees": worktrees,
  "high-availability": { ...highAvailability, ...availabilityInline },
  "load-balancers": { ...loadBalancers, ...balancersInline },
  "mcp-server-that-writes-itself": { ...mcpServer, ...mcpInline },
  "non-relational-databases": { ...nonRelationalDatabases, ...graphInline },
  "offloading-motion-to-the-gpu": gpuMotion,
  "psychology-of-motion": motionPsychology,
  "rate-limiting": rateLimiting,
  "server-sent-events-with-fastapi": serverSentEvents,
  "smooth-scroll": smoothScroll,
  "virtualized-list": virtualizedList,
};
