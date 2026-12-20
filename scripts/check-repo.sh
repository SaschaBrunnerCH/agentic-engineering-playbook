#!/usr/bin/env bash
# Run from the repository root. Pass a revision range to include committed changes.
set -eu

git diff --check
git diff --cached --check
if (( $# )); then
  git diff --check "$1" --
fi

for path in .local/probe .env .env.local; do
  if ! git check-ignore --no-index -q "$path"; then
    echo "Missing ignore rule for $path" >&2
    exit 1
  fi
done

private=$(git ls-files -- ':(glob)**/.local/**' ':(glob)**/.env' ':(glob)**/.env.*')
if [[ -n "$private" ]]; then
  printf 'Remove tracked scratch or environment files:\n%s\n' "$private" >&2
  exit 1
fi

python3 scripts/check-docs.py
