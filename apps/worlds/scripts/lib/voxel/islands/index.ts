import type { Grid } from "../grid.ts";
import { delhi } from "./delhi.ts";
import { directory } from "./directory.ts";
import { edith } from "./edith.ts";
import { hinge } from "./hinge.ts";
import { kimoyo } from "./kimoyo.ts";
import { orbweave } from "./orbweave.ts";
import { quinjet } from "./quinjet.ts";

export const islands = {
  edith,
  "claude-directory": directory,
  quinjet,
  hinge,
  orbweave,
  kimoyo,
  delhi,
} satisfies Record<string, () => Grid>;

export type IslandId = keyof typeof islands;
