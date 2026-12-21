import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";
import { type GuestbookEntry, guestbookSettings, socialProfile } from "@pulkit/shared/guestbook";
import { downloadAvatar } from "../lib/avatars.ts";
import {
  githubAvatar,
  githubProfileLinks,
  githubSubmissions,
  type Submission,
} from "../lib/github.ts";
import { googleSubmissions } from "../lib/google.ts";
import { appendEntries, readEntries, refreshLinks, repositoryRoot } from "../lib/store.ts";
import { profileStatus } from "../lib/verify.ts";

function reason(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  return error.cause instanceof Error ? `${error.message}: ${error.cause.message}` : error.message;
}

async function sync(): Promise<string[]> {
  const failures: string[] = [];
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN is required");
  }
  const settings = guestbookSettings.parse(
    JSON.parse(
      await readFile(resolve(repositoryRoot, "apps/page/data/guestbook-settings.json"), "utf8"),
    ),
  );
  const existing = new Set([
    ...(await readEntries()).map((entry) => entry.id),
    ...settings.removedEntryIds,
  ]);
  const submissions: Submission[] = [];
  try {
    submissions.push(...(await githubSubmissions(settings.repository, token, existing)));
  } catch (error) {
    failures.push(`GitHub issues could not be imported: ${reason(error)}`);
  }
  const sheetId = process.env.GUESTBOOK_GOOGLE_SHEET_ID;
  const credentials = process.env.GUESTBOOK_GOOGLE_CREDENTIALS;
  if (Boolean(sheetId) !== Boolean(credentials)) {
    failures.push("Set both GUESTBOOK_GOOGLE_SHEET_ID and GUESTBOOK_GOOGLE_CREDENTIALS");
  } else if (sheetId && credentials) {
    try {
      const entries = await googleSubmissions(
        sheetId,
        credentials,
        process.env.GUESTBOOK_GOOGLE_SHEET_TAB || undefined,
      );
      for (const entry of entries) {
        if (existing.has(entry.id)) {
          continue;
        }
        const avatar = entry.github ? await githubAvatar(entry.github, token) : null;
        submissions.push({
          entry: avatar ? entry : { ...entry, github: null },
          avatarUrl: avatar?.url ?? null,
          avatarId: avatar?.id ?? entry.id,
        });
      }
    } catch (error) {
      failures.push(`Google Form responses could not be imported: ${reason(error)}`);
    }
  }
  const additions: GuestbookEntry[] = [];
  for (const submission of submissions) {
    try {
      additions.push(await withAvatar(submission));
    } catch (error) {
      console.warn(`Avatar unavailable for ${submission.entry.id}: ${reason(error)}`);
      additions.push({ ...submission.entry, avatar: null });
    }
  }
  console.log(`Imported ${await appendEntries(additions)} new guestbook messages.`);
  const linksByLogin = new Map<string, string[]>();
  const attempted = new Set<string>();
  for (const entry of await readEntries()) {
    const login = entry.github?.toLowerCase();
    if (!login || attempted.has(login)) {
      continue;
    }
    attempted.add(login);
    try {
      linksByLogin.set(login, await currentLinks(login, token));
    } catch (error) {
      console.warn(`Kept the existing profile links for ${login}: ${reason(error)}`);
    }
  }
  console.log(`Refreshed profile links on ${await refreshLinks(linksByLogin)} guestbook messages.`);
  return failures;
}

async function currentLinks(login: string, token: string): Promise<string[]> {
  const links = (await githubProfileLinks(login, token)) ?? [];
  const checked = await Promise.all(
    links.map(async (href) => {
      const profile = socialProfile(href);
      if (!profile || (await profileStatus(profile, token)) === "missing") {
        return null;
      }
      return profile.url;
    }),
  );
  const seen = new Set<string>();
  return checked.flatMap((url) => {
    if (!url || seen.has(url.toLowerCase())) {
      return [];
    }
    seen.add(url.toLowerCase());
    return [url];
  });
}

async function withAvatar({
  entry,
  avatarUrl,
  avatarId,
}: Submission): Promise<Submission["entry"]> {
  return { ...entry, avatar: await downloadAvatar(avatarUrl, avatarId) };
}

try {
  const failures = await sync();
  for (const failure of failures) {
    console.error(`::error::${failure}`);
  }
  if (failures.length > 0) {
    process.exitCode = 1;
  }
} catch (error) {
  console.error(`::error::Guestbook sync failed: ${reason(error)}`);
  process.exitCode = 1;
}
