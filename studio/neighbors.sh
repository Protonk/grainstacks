#!/bin/sh
# Run at the repository root. Refuse to switch a checkout with another HEAD.
set -eu
mkdir -p .neighbors
while read -r commit url; do
  dir=".neighbors/${url##*/}"
  if ! test -d "$dir"; then
    git init -q "$dir"
    git -C "$dir" fetch --depth 1 "$url" "$commit"
    git -C "$dir" checkout --detach FETCH_HEAD
  fi
  test "$(git -C "$dir" rev-parse HEAD)" = "$commit"
done < studio/revisions
cmp .neighbors/a-pulso/site/motion.js site/studio/vendor/motion.js
cmp .neighbors/a-pulso/LICENSE site/studio/vendor/LICENSE
