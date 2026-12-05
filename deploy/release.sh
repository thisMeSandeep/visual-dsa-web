#!/usr/bin/env bash
# Makes an uploaded release live (docs/publish.md §4.3). Runs on the VM as the deploy user,
# piped over SSH by .github/workflows/deploy.yml after rsync has filled releases/<name>/:
#   ssh vm "bash -s -- <name>" < deploy/release.sh
set -euo pipefail

ROOT=/var/www/visualdsa
KEEP=5             # releases kept on disk, the live one included
CARRY_DAYS=30      # how long an old build's JavaScript stays loadable after a deploy

NAME="${1:?usage: release.sh <release-name>}"
cd "$ROOT"
REL="releases/$NAME"
[[ -d "$REL" ]] || { echo "No release at $ROOT/$REL" >&2; exit 1; }
PREV="$(readlink -f current 2>/dev/null || true)"

# A tab opened before this deploy still holds the old HTML, which asks for the old build's
# hashed chunks. Hard-link the previous release's recent chunks into the new one so those
# requests don't 404. Hard links take no extra space, and chunks older than CARRY_DAYS
# (by build time) are left behind, so this doesn't grow forever.
if [[ -n "$PREV" && -d "$PREV/_next/static" ]]; then
  (cd "$PREV" && find _next/static -type f -mtime "-$CARRY_DAYS" -print0) |
    while IFS= read -r -d '' file; do
      [[ -e "$REL/$file" ]] && continue
      mkdir -p "$REL/$(dirname "$file")"
      ln "$PREV/$file" "$REL/$file"
    done
fi

# Atomic switch: nginx follows the symlink on every request, so it needs no reload.
ln -sfn "$REL" current.tmp
mv -Tf current.tmp current
echo "Live: $REL"

# Prune: release names start with a UTC timestamp, so they sort oldest to newest. Keep the
# newest KEEP, and never delete the live one (after a rollback it may be older).
LIVE="$(readlink current)"
mapfile -t releases < <(printf '%s\n' releases/*/ | sed 's#/$##' | sort -r)
for old in "${releases[@]:KEEP}"; do
  [[ "$old" == "$LIVE" ]] && continue
  rm -rf -- "$old"
  echo "Removed $old"
done
