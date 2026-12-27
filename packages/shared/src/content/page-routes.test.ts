import { expect, test } from "bun:test";
import {
  forwardingFile,
  forwardingPage,
  hasTrailingSlash,
  pageFile,
  pageRoute,
  withoutTrailingSlash,
} from "./page-routes.ts";

test("pages build as files that serve without a slash or an extension", () => {
  expect(pageFile("/")).toBe("index.html");
  expect(pageFile("/about")).toBe("about.html");
  expect(pageFile("/exp/acme")).toBe("exp/acme.html");
  expect(["index.html", "exp/acme.html"].map(pageRoute)).toEqual(["/", "/exp/acme"]);
  expect(forwardingFile("/exp/acme")).toBe("exp/acme/index.html");
});

test("only the home page may end in a slash", () => {
  expect(hasTrailingSlash("/")).toBe(false);
  expect(hasTrailingSlash("/about")).toBe(false);
  expect(hasTrailingSlash("/about/")).toBe(true);
  expect(withoutTrailingSlash("/")).toBe("/");
  expect(withoutTrailingSlash("/about/")).toBe("/about");
});

test("old slash addresses forward to the clean URL with their query and fragment", () => {
  const html = forwardingPage("/exp/acme", "https://example.com");
  expect(html).toContain('<link rel="canonical" href="https://example.com/exp/acme" />');
  expect(html).toContain('content="0; url=/exp/acme"');
  expect(html).toContain('location.replace("/exp/acme" + location.search + location.hash)');
  expect(html).not.toContain("noindex");
});
