#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
if [ "${GITHUB_REF:-}" != refs/heads/main ]; then
  printf '%s\n' 'Blog publishing only runs on main.' >&2
  exit 1
fi
if [ -z "${GH_TOKEN:-}" ] && ! gh auth status --hostname github.com >/dev/null 2>&1; then
  printf '%s\n' 'An existing authenticated GitHub session or BLOG_PUBLISH_TOKEN is required. Use the local gh session or a target-only token with Contents read/write.' >&2
  exit 1
fi
case "${SOURCE_REVISION:-}" in
'' | *[!0-9a-f]*)
  printf '%s\n' 'A verified source revision is required.' >&2; exit 1
  ;;
esac
if [ "${#SOURCE_REVISION}" -ne 40 ]; then
  printf '%s\n' 'The verified source revision must be a full commit SHA.' >&2
  exit 1
fi
build=${1:-apps/blog/dist}
publisher=${PUKBOT_BIN:-pukbot}
for command in git gh python3 "$publisher"; do
  if ! command -v "$command" >/dev/null 2>&1; then
    printf '%s\n' "Missing publishing command: $command" >&2
    exit 1
  fi
done
for file in index.html 404.html CNAME feed.xml sitemap.xml my-first-talk.html; do
  if [ ! -f "$build/$file" ]; then
    printf '%s\n' "Missing verified blog artifact: $file" >&2
    exit 1
  fi
done
if [ "$(cat "$build/CNAME")" != pulkit.blog ] || [ -n "$(find "$build" -name .git -o -name .github -o -type l)" ]; then
  printf '%s\n' 'Invalid blog artifact domain, Git metadata, workflow files or symlinks.' >&2
  exit 1
fi
gh api repos/pulkitxm/pulkit.blog --jq '.permissions.push == true' | grep -qx true || {
  printf '%s\n' 'BLOG_PUBLISH_TOKEN cannot write pulkitxm/pulkit.blog. Check its repository selection and Contents read/write permission.' >&2
  exit 1
}
work=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/blog-publish.XXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
site="$work/site"
mkdir "$site"
cp -R "$build"/. "$site"/
touch "$site/.nojekyll"
python3 - "$site" "$SOURCE_REVISION" <<'PYCODE'
import hashlib
import json
import pathlib
import sys

root = pathlib.Path(sys.argv[1])
receipt = {
    "source_repository": "pulkitxm/pulkit.page",
    "source_revision": sys.argv[2],
    "index_sha256": hashlib.sha256((root / "index.html").read_bytes()).hexdigest(),
    "article_sha256": hashlib.sha256((root / "my-first-talk.html").read_bytes()).hexdigest(),
}
(root / "publication.json").write_text(json.dumps(receipt, sort_keys=True) + "\n")
PYCODE
sh "$here/publish-site.sh" "pulkit.blog" "$site" "$work"
