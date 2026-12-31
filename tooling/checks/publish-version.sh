#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
version=${1:-}
build=${2:-}
case "$version" in
v[0-9] | v[0-9][0-9]) ;;
*)
  printf '%s\n' 'Usage: publish-version.sh <vN> <dist directory>' >&2; exit 1
  ;;
esac
if [ -z "$build" ] || [ ! -d "$build" ]; then
  printf '%s\n' "Missing verified build directory for $version." >&2
  exit 1
fi
if [ "${GITHUB_REF:-}" != refs/heads/main ]; then
  printf '%s\n' 'Version publishing only runs on main.' >&2
  exit 1
fi
if [ -z "${GH_TOKEN:-}" ]; then
  printf '%s\n' "::warning::VERSIONS_PUBLISH_TOKEN is not configured, so $version.pulkit.page was not published."
  exit 0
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
domain="$version.pulkit.page"
target="pulkitxm/$domain"
publisher=${PUKBOT_BIN:-pukbot}
for command in git gh "$publisher"; do
  if ! command -v "$command" >/dev/null 2>&1; then
    printf '%s\n' "Missing publishing command: $command" >&2
    exit 1
  fi
done
for file in index.html CNAME .nojekyll; do
  if [ ! -f "$build/$file" ]; then
    printf '%s\n' "Missing verified $version artifact: $file" >&2
    exit 1
  fi
done
if [ "$(cat "$build/CNAME")" != "$domain" ] || [ -n "$(find "$build" -name .git -o -name .github -o -type l)" ]; then
  printf '%s\n' "Invalid $version artifact domain, Git metadata, workflow files or symlinks." >&2
  exit 1
fi
gh api "repos/$target" --jq '.permissions.push == true' | grep -qx true || {
  printf '%s\n' "VERSIONS_PUBLISH_TOKEN cannot write $target. Check its repository selection and Contents read/write permission." >&2
  exit 1
}
work=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/version-publish.XXXXXX")
trap 'rm -rf "$work"' EXIT
trap 'exit 1' HUP INT TERM
site="$work/site"
mkdir -p "$site"
cp -R "$build"/. "$site"/
printf '{"source_repository":"pulkitxm/pulkit.page","source_revision":"%s","version":"%s"}\n' "$SOURCE_REVISION" "$version" >"$site/publication.json"
sh "$here/publish-site.sh" "$domain" "$site" "$work"
