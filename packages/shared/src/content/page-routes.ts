import { escapeHtml } from "../browser/html.ts";

export function pageFile(route: string): string {
  return route === "/" ? "index.html" : `${route.slice(1)}.html`;
}

export function pageRoute(file: string): string {
  return file === "index.html" ? "/" : `/${file.slice(0, -".html".length)}`;
}

export function forwardingFile(route: string): string {
  return `${route.slice(1)}/index.html`;
}

export function hasTrailingSlash(pathname: string): boolean {
  return pathname !== "/" && pathname.endsWith("/");
}

export function withoutTrailingSlash(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

export function forwardingPage(route: string, origin = ""): string {
  const target = escapeHtml(route);
  const script = JSON.stringify(route).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page has moved</title>
    <link rel="canonical" href="${escapeHtml(origin + route)}" />
    <script>location.replace(${script} + location.search + location.hash);</script>
    <meta http-equiv="refresh" content="0; url=${target}" />
  </head>
  <body>
    <main><h1>This page has moved</h1><p><a href="${target}">Open the new page</a></p></main>
  </body>
</html>
`;
}
