import { z } from "zod";

export const usagePath = "builds/usage.json";
export const goal = { billions: 400, by: "2026-12-31" };

export const goalTokens = `${goal.billions} billion+ tokens`;

export const usageSchema = z.strictObject({
  counted: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  billions: z.number().positive(),
  models: z.array(z.strictObject({ name: z.string(), share: z.number().nonnegative() })).min(2),
  months: z
    .array(
      z.strictObject({
        month: z.string().regex(/^\d{4}-\d{2}$/),
        billions: z.number().nonnegative(),
      }),
    )
    .min(2),
});
export type Usage = z.infer<typeof usageSchema>;
