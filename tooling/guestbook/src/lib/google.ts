import { createHash } from "node:crypto";
import { type GuestbookEntry, guestbookEntry } from "@pulkit/shared/guestbook";
import { isValid } from "date-fns";
import { fromZonedTime } from "date-fns-tz";
import { GoogleAuth } from "google-auth-library";
import { z } from "zod";
import type { Request } from "./github.ts";

const sheetValues = z.array(z.array(z.union([z.string(), z.number(), z.boolean()])));
const credentialsSchema = z.object({ client_email: z.email(), private_key: z.string().min(1) });

function githubLogin(value: string): string | null {
  const login = value
    .trim()
    .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "")
    .replace(/^@/, "")
    .replace(/[/?#].*$/, "");
  return guestbookEntry.shape.github.safeParse(login).data ?? null;
}

export function googleEntries(
  values: z.infer<typeof sheetValues>,
  sheetId: string,
  timeZone: string,
): GuestbookEntry[] {
  const [header, ...rows] = values;
  if (header?.[1] !== "Name" || header[2] !== "Message" || header[3] !== "GitHub username") {
    throw new Error(
      "Google Sheet must contain Timestamp, Name, Message, GitHub username in columns A:D",
    );
  }
  const entries: GuestbookEntry[] = [];
  for (const [index, row] of rows.entries()) {
    if (row.every((value) => value === "")) {
      continue;
    }
    const [timestamp, rawName = "", rawMessage = "", rawUsername = ""] = row;
    if (
      typeof timestamp !== "number" ||
      !Number.isFinite(timestamp) ||
      timestamp < 1 ||
      timestamp > 100000
    ) {
      console.warn(`Skipped invalid Google Form row ${index + 2}.`);
      continue;
    }
    const name = String(rawName);
    const message = String(rawMessage);
    const username = String(rawUsername);
    const localDate = new Date(Math.round((timestamp - 25569) * 86400000))
      .toISOString()
      .slice(0, -1);
    const instant = fromZonedTime(localDate, timeZone);
    if (!isValid(instant)) {
      throw new Error("Invalid Google Sheet time zone");
    }
    const createdAt = instant.toISOString();
    const hash = createHash("sha256")
      .update(JSON.stringify([sheetId, timestamp, rawName, rawMessage, rawUsername]))
      .digest("hex")
      .slice(0, 24);
    const parsed = guestbookEntry.safeParse({
      id: `google-${hash}`,
      name: name.trim().replaceAll("\u2014", ","),
      message: message.trim().replaceAll("\r\n", "\n").replaceAll("\u2014", ","),
      createdAt,
      github: githubLogin(username),
      avatar: null,
    });
    if (parsed.success) {
      entries.push(parsed.data);
    } else {
      console.warn(`Skipped invalid Google Form row ${index + 2}.`);
    }
  }
  return entries;
}

function serviceAccount(json: string): z.infer<typeof credentialsSchema> | null {
  let value: unknown = null;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  return credentialsSchema.safeParse(value).data ?? null;
}

export async function googleSubmissions(
  sheetId: string,
  credentialsJson: string,
  tab = "Form Responses 1",
  request: Request = fetch,
): Promise<GuestbookEntry[]> {
  const credentials = serviceAccount(credentialsJson);
  if (!credentials) {
    throw new Error(
      "GUESTBOOK_GOOGLE_CREDENTIALS must be a service account JSON key with client_email and private_key",
    );
  }
  const auth = new GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  let token: string | null | undefined;
  try {
    token = await auth.getAccessToken();
  } catch (cause) {
    throw new Error("Google Sheets authentication failed", { cause });
  }
  if (!token) {
    throw new Error("Google Sheets authentication returned no token");
  }
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}`;
  const range = encodeURIComponent(`'${tab.replaceAll("'", "''")}'!A:D`);
  const responses = await Promise.all([
    request(`${base}?fields=properties(timeZone)`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(20000),
    }),
    request(
      `${base}/values/${range}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`,
      { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) },
    ),
  ]);
  for (const response of responses) {
    if (!response.ok) {
      throw new Error(`Google Sheets request failed: HTTP ${response.status}`);
    }
  }
  const [metadata, data] = await Promise.all(responses.map((response) => response.json()));
  const { properties } = z
    .object({ properties: z.object({ timeZone: z.string() }) })
    .parse(metadata);
  const { values } = z.object({ values: sheetValues.default([]) }).parse(data);
  const entries = googleEntries(values, sheetId, properties.timeZone);
  console.log(`Read ${entries.length} Google Form responses.`);
  return entries;
}
