import { z } from "zod";

export const activityPath = "builds/activity.json";

const count = z.number().int().nonnegative();

export const activitySchema = z.strictObject({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  days: z.array(count).min(300),
  commits: count,
  pullRequests: count,
  repositories: count,
  directoryStars: count,
});
