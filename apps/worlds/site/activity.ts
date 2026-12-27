import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { activityPath, activitySchema } from "./lib/activity-schema.ts";

const query = `{
  user(login: "pulkitxm") {
    repositories(privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false) { totalCount }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
  repository(owner: "pulkitxm", name: "claude-directory") { stargazerCount }
}`;
const count = z.number().int().nonnegative();
const replySchema = z.object({
  data: z.object({
    user: z.object({
      repositories: z.object({ totalCount: count }),
      contributionsCollection: z.object({
        totalCommitContributions: count,
        totalPullRequestContributions: count,
        contributionCalendar: z.object({
          weeks: z.array(
            z.object({
              contributionDays: z.array(z.object({ date: z.string(), contributionCount: count })),
            }),
          ),
        }),
      }),
    }),
    repository: z.object({ stargazerCount: count }),
  }),
});

const reply = await Bun.$`gh api graphql -f query=${query}`.json();
const { user, repository } = replySchema.parse(reply).data;
const days = user.contributionsCollection.contributionCalendar.weeks.flatMap(
  (week) => week.contributionDays,
);
const activity = activitySchema.parse({
  from: days[0]?.date,
  days: days.map((day) => day.contributionCount),
  commits: user.contributionsCollection.totalCommitContributions,
  pullRequests: user.contributionsCollection.totalPullRequestContributions,
  repositories: user.repositories.totalCount,
  directoryStars: repository.stargazerCount,
});
writeFileSync(join(import.meta.dir, "..", activityPath), `${JSON.stringify(activity)}\n`);
