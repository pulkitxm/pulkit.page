# Portfolio versions

[Documentation index](index.md) · [Deployment](deployment.md) · [Continuous integration](continuous-integration.md)

Every earlier portfolio design lives in this repository as its own workspace and
is published on its own subdomain. The [designs page](../apps/page/content/designs.md)
on pulkit.page lists them, newest first, with a screenshot of each.

| Version | Workspace                      | Domain           | Original stack             |
| ------- | ------------------------------ | ---------------- | -------------------------- |
| v6      | [versions/v6](../versions/v6/) | `v6.pulkit.page` | Static HTML and Tailwind   |
| v5      | [versions/v5](../versions/v5/) | `v5.pulkit.page` | Next.js and Tailwind CSS   |
| v4      | [versions/v4](../versions/v4/) | `v4.pulkit.page` | Next.js and Tailwind CSS   |
| v3      | [versions/v3](../versions/v3/) | `v3.pulkit.page` | React, Vite and Sass       |
| v2      | [versions/v2](../versions/v2/) | `v2.pulkit.page` | Create React App           |
| v1      | [versions/v1](../versions/v1/) | `v1.pulkit.page` | A single HTML and CSS page |

Each version was rebuilt on this repository's stack and kept visually identical to
the original: static HTML, Tailwind CSS compiled at build time, small TypeScript
browser scripts without a client framework, self-hosted fonts and media, and no
runtime requests to other origins. Dynamic data that the originals loaded at
runtime, such as contribution graphs or blog lists, is a snapshot of what the
original showed when it was ported. Forms open a prefilled email instead of
calling a backend. Personal documents such as letters and certificates are
not published.

## Workspace layout

```text
versions/vN/
  CNAME          production hostname, copied into dist
  package.json   @pulkit/vN scripts that call the archive CLI
  styles.css     Tailwind CSS entry for this version
  pages/         one HTML document per route
  partials/      HTML fragments included with {{ > name }}
  scripts/       TypeScript browser entries, bundled to /scripts/<name>.js
  assets/        fonts, images, video and documents, copied to /assets/
```

[packages/archive](../packages/archive/) is the builder. `pages/index.html`
becomes `/`, `pages/about.html` becomes `/about`, `pages/exp/acme.html` becomes
`/exp/acme`, and `pages/404.html` becomes the `404.html` that GitHub Pages
serves for unknown paths. A partial placeholder `{{ > name }}` inserts
`partials/name.html`; nested partials are allowed, while circular or unknown
placeholders fail the build. Every top-level file in `scripts/` is a browser
entry bundled with Bun.

A version can reuse current pulkit.page content without any runtime request.
Scripts may import JSON from the repository, such as the guestbook data, so Bun
bundles it at build time, and an `archive.assets` map in the workspace's
`package.json` copies a repository folder into `/assets/<name>/`. v5 uses both to
show the current guestbook, read-only. v6 shares the event and client work photos
the same way, and `archive.omit` lists the shared files that stay out of its build.
Its directory cards link to the pages on pulkit.page. The archived versions are static: they
have no APIs, never submit forms to a server and never sign anyone in.

## Commands

Run these inside a version workspace, or through Turbo from the root with
`--filter=./versions/vN`:

| Command                 | What it does                                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `bun run dev`           | Build, serve on loopback, and rebuild when sources change                                                                                      |
| `bun run build`         | Write the production build into `dist/`                                                                                                        |
| `bun run start`         | Serve an existing `dist/`                                                                                                                      |
| `bun run check:site`    | Fail on any local link, image, script or stylesheet that is missing                                                                            |
| `bun run check:html`    | Validate the built HTML with html-validate                                                                                                     |
| `bun run check:browser` | Load every route at desktop and mobile sizes in Chromium, failing on console errors, page errors, HTTP errors or any request to another origin |

Development servers prefer ports 4001 to 4006 for v1 to v6.

## Screenshots

[tooling/designs](../tooling/designs/) owns the screenshots shown on the designs
page. `bun run designs:capture` builds each version, opens it in Chromium at
1440 by 900 pixels with a fixed clock, a seeded random number generator,
finished entrance animations and every request to another origin blocked, and
saves `apps/page/assets/content/designs/vN.webp`.

[captures.json](../tooling/designs/captures.json) records a source hash for each
version: its tracked files, the builder sources and the capture settings. A
capture runs only when that hash changes, so unrelated merges never touch a
screenshot. When a version's sources change without a visible difference, the
existing screenshot is kept byte for byte and only the hash is updated.
`bun run designs:capture --force v3` recaptures specific versions regardless.
`bun run check:designs`, part of `bun run ci`, requires a manifest entry, a
1440 by 900 WebP capture and a designs page section for every version.

The [Refresh designs](../.github/workflows/designs.yml) workflow runs on every push
to `main`. When a capture changed, it runs every local gate, commits the new
screenshots and manifest to `main` as `github-actions[bot]` through Pukbot, and
then runs the full CI workflow against that revision. Pushes made with the
workflow token do not start another run.

## Adding a version

1. Create `versions/vN` with the layout above and a `CNAME` of `vN.pulkit.page`.
2. Add `vN` to the `versions` and `deploy-versions` matrices in
   [ci.yml](../.github/workflows/ci.yml).
3. Add a `## vN` section to the designs page with the screenshot path and the
   domain, then run `bun run designs:capture vN`.
4. Create the publishing repository and DNS record described below.

## Publishing

GitHub Pages serves one custom domain per repository, so each version publishes
its checked build to the `gh-pages` branch of its own public repository,
`pulkitxm/vN.pulkit.page`, the same way pulkit.blog does. Those repositories only
hold built output; never edit them by hand.

The `deploy-versions` job runs after the CI gate on every `main` revision,
alongside the jobs that deploy pulkit.page and pulkit.blog. It downloads each version's checked artifact and runs
[publish-version.sh](../tooling/checks/publish-version.sh), which verifies the
domain, rejects Git metadata, workflow files and symlinks, stages the complete
build on top of the current `gh-pages` head, writes `publication.json` with the
source revision, and commits through a Pukbot dry run followed by the real
commit. Without the `VERSIONS_PUBLISH_TOKEN` secret it logs a warning and
publishes nothing.

One-time setup for each version:

1. Create the public repository `pulkitxm/vN.pulkit.page` with an initial commit
   on a `gh-pages` branch.
2. In its **Settings, Pages**, choose **Deploy from a branch**, `gh-pages`,
   `/ (root)`, set the custom domain `vN.pulkit.page`, and enforce HTTPS once the
   certificate is issued.
3. Create a fine-grained token restricted to the six version repositories with
   **Contents: Read and write**, and save it as `VERSIONS_PUBLISH_TOKEN` in a
   `pulkit-versions` deployment environment of this repository with required
   owner reviewers.
4. Add a DNS record for each subdomain at the registrar:

| Type    | Name | Value                |
| ------- | ---- | -------------------- |
| `CNAME` | `v1` | `pulkitxm.github.io` |
| `CNAME` | `v2` | `pulkitxm.github.io` |
| `CNAME` | `v3` | `pulkitxm.github.io` |
| `CNAME` | `v4` | `pulkitxm.github.io` |
| `CNAME` | `v5` | `pulkitxm.github.io` |
| `CNAME` | `v6` | `pulkitxm.github.io` |

Verifying `pulkit.page` under the account's **Settings, Pages** also protects
its immediate subdomains from being claimed by other accounts.
