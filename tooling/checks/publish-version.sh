#!/bin/sh
set -eu
version=${1:-}
build=${2:-}
case "$version" in
  v[0-9]|v[0-9][0-9]) ;;
  *) printf '%s\n' 'Usage: publish-version.sh <vN> <dist directory>' >&2; exit 1 ;;
esac
if [ -z "$build" ] || [ ! -d "$build" ]; then
  printf '%s\n' "Missing verified build directory for $version." >&2
  exit 1
fi
if [ "${GITHUB_EVENT_NAME:-}" != workflow_dispatch ] || [ "${GITHUB_REF:-}" != refs/heads/main ] || [ "${VERSION_PUBLISH_APPROVED:-}" != true ]; then
  printf '%s\n' 'Version publishing requires an approved manual dispatch on main with publish=true.' >&2
  exit 1
fi
if [ -z "${GH_TOKEN:-}" ]; then
  printf '%s\n' "::warning::VERSIONS_PUBLISH_TOKEN is not configured, so $version.pulkit.page was not published."
  exit 0
fi
case "${SOURCE_REVISION:-}" in
  ''|*[!0-9a-f]*) printf '%s\n' 'A verified source revision is required.' >&2; exit 1 ;;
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
publish=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/version-publish.XXXXXX")
trap 'rm -rf "$publish"' EXIT
trap 'exit 1' HUP INT TERM
cp -R "$build"/. "$publish"/
printf '{"source_repository":"pulkitxm/pulkit.page","source_revision":"%s","version":"%s"}\n' "$SOURCE_REVISION" "$version" > "$publish/publication.json"
cd "$publish"
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES
git init -q -b gh-pages
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git config 'credential.https://github.com.helper' '!gh auth git-credential'
git remote add origin "https://github.com/$target.git"
git fetch -q --depth 1 origin gh-pages
git reset -q --soft FETCH_HEAD
git add -A
if git diff --cached --quiet; then
  printf '%s\n' "$domain is already up to date"
  exit 0
fi
expected=$(git rev-parse HEAD)
current=$(git ls-remote origin refs/heads/gh-pages | cut -f1)
if [ "$current" != "$expected" ]; then
  printf '%s\n' "The $domain publishing branch changed. Review the latest target and retry." >&2
  exit 1
fi
message="Publish $domain from pulkitxm/pulkit.page@$SOURCE_REVISION"
"$publisher" commit create --repo "$target" --branch gh-pages --message "$message" --dry-run --json >/dev/null
"$publisher" commit create --repo "$target" --branch gh-pages --message "$message" --json
printf '%s\n' "Published the verified $version artifact through Pukbot."
