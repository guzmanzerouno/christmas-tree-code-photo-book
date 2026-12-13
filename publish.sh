#!/usr/bin/env bash
# Publishes the site to Cloudflare Pages.
# Every script gets the same version stamp, so a browser never mixes files from two releases
# (Cloudflare lets browsers keep .js files for hours; the stamp makes each release a new address).
set -euo pipefail
cd "$(dirname "$0")"

project="christmas-tree-code-photo-book"          # your Cloudflare Pages project
stamp="$(git rev-parse --short HEAD 2>/dev/null || date +%s)"
out="$(mktemp -d)"

cp index.html arbolito.js panel.js video.js worker.js app.js og.jpg _headers LICENSE "$out"/
sed -E "s/\\.js\\?v=[A-Za-z0-9]+/.js?v=$stamp/g" index.html > "$out/index.html"

echo "Publishing release $stamp to $project…"
npx --yes wrangler@3 pages deploy "$out" --project-name "$project" --branch main --commit-dirty=true
rm -rf "$out"
