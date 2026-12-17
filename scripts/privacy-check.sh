#!/usr/bin/env bash
# Fails if any private term appears in the files, the git history or the author emails.
# Usage: scripts/privacy-check.sh TERMS_FILE   (one term per line; keep that file outside the repository)
set -euo pipefail
terms=${1:?Usage: $0 TERMS_FILE}
[ -s "$terms" ] || { echo "No terms in $terms" >&2; exit 2; }
terms=$(cd "$(dirname "$terms")" && pwd)/$(basename "$terms")
cd "$(git rev-parse --show-toplevel)"
found=0
while IFS= read -r term || [ -n "$term" ]; do
  [ -n "$term" ] || continue
  if git ls-files --cached --others --exclude-standard -z | xargs -0 grep -liF -e "$term" --; then found=1; echo "  ^ contain: $term"; fi
  if git log -p --all --format='%H %an %ae %cn %ce %B' | grep -aiF -e "$term" > /dev/null; then found=1; echo "Git history contains: $term"; fi
done < "$terms"
[ "$found" = 0 ] && echo "No private terms found."
exit "$found"
