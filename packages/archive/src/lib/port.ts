import process from "node:process";

export function requestedPort(): { port: number; strict: boolean } {
  const explicit = process.env.PORT;
  if (explicit !== undefined && explicit !== "") {
    return { port: Number(explicit), strict: true };
  }
  return { port: Number(process.env.SITE_PORT ?? 4000), strict: false };
}
