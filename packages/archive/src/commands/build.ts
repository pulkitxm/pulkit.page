import process from "node:process";
import { logDuration } from "@pulkit/shared/duration";
import { buildSite } from "../lib/build.ts";

const startedAt = performance.now();
const pages = await buildSite({ root: process.cwd(), minify: true, production: true });
logDuration(`Built ${pages} pages into dist`, startedAt);
