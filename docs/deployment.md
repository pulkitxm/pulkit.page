# Deployment

[Documentation index](index.md) · [Continuous integration](continuous-integration.md)

Both sites are served by GitHub Pages. A repository can publish only one Pages
site, so each site uses its own repository while all code stays here:

| Site        | Built from                     | Served by                                                       | Pages source          |
| ----------- | ------------------------------ | --------------------------------------------------------------- | --------------------- |
| pulkit.page | [apps/worlds](../apps/worlds/) | this repository                                                 | GitHub Actions        |
| pulkit.blog | [apps/worlds](../apps/worlds/) | [pulkitxm/pulkit.blog](https://github.com/pulkitxm/pulkit.blog) | the `gh-pages` branch |

The earlier portfolio designs under `versions/` publish the same way to their own
repositories, `pulkitxm/v1.pulkit.page` to `pulkitxm/v5.pulkit.page`; see
[portfolio versions](portfolio-versions.md#publishing).

The pulkit.blog repository is only a publishing target. Never edit it by hand;
every deployment replaces its `gh-pages` branch contents.

## What runs when

The [CI workflow](../.github/workflows/ci.yml) builds and checks both apps on
every pull request and push to main. A newer pull request or branch run cancels
the older run for that ref. Main runs are isolated by workflow and revision and
are allowed to finish.

Every revision on `main` deploys after the `CI` gate passes: each push, each
guestbook sync and any manual dispatch of CI on `main`. Pull requests and merge
queue runs never deploy. Each deploy job downloads its checked build artifact,
serializes per site and skips publishing if the source revision is no longer
current, because the newer revision's run deploys instead.

Once every site has deployed, the **Record the deployment** job adds a successful
`Deployed` check run to the revision, unless `main` has moved on and the deploys
stood down for the newer revision. The hourly guestbook sync reads that check
on the latest `main` commit. When it is missing and no CI run for the commit is in
progress, the sync runs CI against that commit, so a failed or interrupted deploy
is retried on the next sync instead of leaving the live sites behind `main`.

- **Deploy pulkit.page** uploads the checked Pages artifact and deploys it in the
  `github-pages` environment. It is the only job with `pages: write` and
  `id-token: write`.
- **Deploy pulkit.blog** checks the artifact against the gallery route and asset allowlists, then
  runs [publish-blog.sh](../tooling/checks/publish-blog.sh). The script requires
  a run on `main`, a full verified source SHA, the production domain
  and expected output files, and target repository access. It then runs
  [publish-site.sh](../tooling/checks/publish-site.sh), which works in an isolated
  temporary checkout based on the existing `gh-pages` head and rejects a changed
  target head. Changes go out in commits of at most 200 files, because GitHub rejects
  very large ones: new assets first, then pages, then deletions. Each commit passes a
  Pukbot dry run and lands through `pukbot commit create`. An unchanged build
  makes no commit. The source workflow verifies the installed Pukbot binary's hash.

Blog publishing uses default Pukbot mode with an existing authenticated local
GitHub session or the optional environment `BLOG_PUBLISH_TOKEN`. This supports generated files larger than the
60,000-byte per-file limit of app-authored mode. The target contains generated
site files and no workflow changes, so Contents read/write access to the blog
repository is sufficient; Workflows permission is not requested. The source
repository's automatic workflow token and the old SSH deploy key are not used to
write the separate target. Failed authorization, failed dry runs and target races stop publishing with an
error. Without the CI token, the job verifies an existing manual publication
instead of attempting an unauthorized write. There is no direct Git
commit or push fallback.

Production builds copy each app's `CNAME` into `dist/`, which keeps both custom
domains attached to their Pages sites. A preview build for another origin leaves
it out, so a preview cannot claim a production domain. Both builds write the shared
not-found page to `dist/404.html`, which is the file GitHub Pages serves, with
status 404, for any path it cannot match. Old pulkit.page `/blogs/` URLs are not
redirected; they reach that page.

## Manual blog publication

Only without `BLOG_PUBLISH_TOKEN`: build the merged source, run the artifact and
site checks, and run [publish-blog.sh](../tooling/checks/publish-blog.sh) with the
existing local GitHub session. Set `GITHUB_REF=refs/heads/main` and
`SOURCE_REVISION` to the full verified source SHA. Do not copy a personal token into repository secrets
or logs. The script uses the authenticated session directly and writes the source
revision and built-page hashes into `publication.json` before publishing the
complete artifact through Pukbot.

Without `BLOG_PUBLISH_TOKEN`, the CI deployment job runs
[verify-blog-publication.py](../tooling/checks/verify-blog-publication.py). It
requires an exact deployed source-revision receipt, matching home/article bytes,
the current project collection description, and HTTP 404 or 410 for every retired
capture and gallery bundle. Redirects, HTTP 403, network failures, stale
receipts and mismatched content fail closed. A missing token alone is not a
publication success. The manual deployment must already exist.

Unattended publishing uses a fine-grained `BLOG_PUBLISH_TOKEN` restricted to
`pulkitxm/pulkit.blog` with **Contents: Read and write** in the `pulkit-blog`
deployment environment. The old `BLOG_DEPLOY_KEY` is unused. Keep the existing
target `gh-pages` branch; the publisher never replaces its history or creates a
new root.

The pulkit.page build keeps every address of the earlier site, without its trailing
slash; the slash form forwards. The same build makes pulkit.blog: its last step,
[blog.ts](../apps/worlds/site/blog.ts), moves the posts from `apps/blog/content` out of
`dist` into `blog/dist` and points the links between the two sites at the right domain,
so pulkit.page has no `/writing` pages.

Merging to `main` publishes. Both sites still pass all required checks first. The
portfolio job publishes its checked Pages artifact; the blog job publishes with
its target token or verifies the manual deployment. Keep the blog Pages source
set to `gh-pages`, `/ (root)`, with custom domain `pulkit.blog` and HTTPS enforced.
Recheck the deployed sites and removed direct URLs after publishing.

## Domains

pulkit.page keeps its current Pages configuration in this repository. For
pulkit.blog, create these records at the registrar:

| Type    | Name  | Value                                                                                      |
| ------- | ----- | ------------------------------------------------------------------------------------------ |
| `A`     | `@`   | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`                 |
| `AAAA`  | `@`   | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `CNAME` | `www` | `pulkitxm.github.io`                                                                       |

To stop anyone else from claiming the domain on GitHub Pages, verify it under
your account's **Settings, Pages, Add a domain** and add the `TXT` record that
page shows.

## Changing a domain

Each app's `CNAME` file is the single source of its production hostname. The
engine reads it for canonical URLs, social metadata, the sitemap and the feed,
and production builds publish it for Pages. Change the file, update DNS, and
update the custom domain in that site's Pages settings.
