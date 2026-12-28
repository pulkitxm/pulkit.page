# pulkit.page

This is the source of my portfolio and my blog. I write Markdown, and a small static site generator in the repo turns it into both sites. There is no client framework, so pages are plain HTML with a little script where it is needed.

You can reuse the code for noncommercial work under the PolyForm Noncommercial license. The writing is CC BY-NC-ND 4.0. My name, portrait and personal documents are not licensed, so replace them if you build on it.

## What it does

- Builds pulkit.page and pulkit.blog from one codebase
- Turns each Markdown file into a page, with its route taken from the file path
- Makes social cards, a sitemap and an Atom feed for the blog
- Publishes a Markdown copy of every page, plus an `llms.txt` index
- Keeps the first portfolio and the five that followed it online, each on its own subdomain. This is the seventh
- Audits every page with Lighthouse on mobile and desktop

## How it works

Neither app contains JavaScript of its own. Each is a folder of content and assets, and shared packages do the rest: the engine, the theme, code highlighting, embeds and interactive demos.

Caching happens in layers. Turborepo skips a site when none of its inputs changed. Inside a build, the engine renders again only the pages whose inputs changed. The dev server renders a page when you ask for it and prints how long that took.

The same checks run before every commit and in CI: tests, content rules, links, HTML and SEO. CI also opens the pages in a real browser. A deploy goes out only when all of them pass.
