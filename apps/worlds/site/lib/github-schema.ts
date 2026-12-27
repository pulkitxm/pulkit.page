import { z } from "zod";

export const githubPath = "builds/github.json";

export const githubSchema = z.strictObject({
  stars: z.record(z.string(), z.number().int().nonnegative()),
  listed: z.array(
    z.strictObject({
      repo: z.string(),
      title: z.string().min(1),
      description: z.string().min(1),
      started: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      stack: z.array(z.string()),
      site: z.url().optional(),
    }),
  ),
});
