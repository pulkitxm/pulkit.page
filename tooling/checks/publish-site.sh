#!/bin/sh
set -eu
domain=$1
site=$2
work=$3
target="pulkitxm/$domain"
publisher=${PUKBOT_BIN:-pukbot}
publish="$work/repository"
mkdir -p "$publish"
cd "$publish"
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES
git init -q -b gh-pages
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git config 'credential.https://github.com.helper' '!gh auth git-credential'
git remote add origin "https://github.com/$target.git"
git fetch -q --depth 1 origin gh-pages
git reset -q --hard FETCH_HEAD
expected=$(git rev-parse HEAD)
current=$(git ls-remote origin refs/heads/gh-pages | cut -f1)
if [ "$current" != "$expected" ]; then
  printf '%s\n' "The $domain publishing branch changed. Review the latest target and retry." >&2
  exit 1
fi
(cd "$site" && find . -type f ! -path ./publication.json -print) | sed 's#^\./##' | sort | while IFS= read -r file; do
  cmp -s "$site/$file" "$file" || printf '%s %s\n' "$(wc -c < "$site/$file" | tr -d ' ')" "$file"
done > "$work/changed"
{
  grep -v '\.html$' "$work/changed" || true
  grep '\.html$' "$work/changed" || true
  find . -path ./.git -prune -o -type f -print | sed 's#^\./##' | sort | while IFS= read -r file; do
    [ -e "$site/$file" ] || printf '0 %s\n' "$file"
  done
  printf '0 publication.json\n'
} > "$work/changes"
awk '{ if (count && (bytes + $1 > 5000000 || count >= 200)) { batch++; bytes = 0; count = 0 } bytes += $1; count++; sub(/^[0-9]+ /, ""); print batch + 1, $0 }' "$work/changes" > "$work/batches"
total=$(tail -n 1 "$work/batches" | cut -d ' ' -f 1)
batch=1
published=0
while [ "$batch" -le "$total" ]; do
  sed -n "s/^$batch //p" "$work/batches" | while IFS= read -r file; do
    if [ -e "$site/$file" ]; then
      mkdir -p "$(dirname "$file")"
      cp "$site/$file" "$file"
    else
      rm -f "$file"
    fi
  done
  git add -A
  if ! git diff --cached --quiet; then
    message="Publish $domain from pulkitxm/pulkit.page@$SOURCE_REVISION"
    if [ "$total" -gt 1 ]; then
      message="$message (part $batch of $total)"
    fi
    "$publisher" commit create --repo "$target" --branch gh-pages --message "$message" --dry-run --json >/dev/null
    "$publisher" commit create --repo "$target" --branch gh-pages --message "$message" --json
    published=$((published + 1))
    git fetch -q --depth 1 origin gh-pages
    git reset -q --hard FETCH_HEAD
  fi
  batch=$((batch + 1))
done
if [ "$published" -eq 0 ]; then
  printf '%s\n' "$domain is already up to date"
  exit 0
fi
printf '%s\n' "Published the verified $domain artifact through Pukbot in $published commits."
