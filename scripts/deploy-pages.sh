#!/usr/bin/env bash
# Build the site for GitHub Pages and push it to the gh-pages branch.
# Live at https://kannan-dev-01.github.io/portfolio-4.0/
# Push as the personal account: gh auth switch -u Kannan-Dev-01 first.
set -euo pipefail
cd "$(dirname "$0")/.."

npx ng build --base-href /portfolio-4.0/
out=dist/portfolio/browser
cp "$out/index.html" "$out/404.html"
touch "$out/.nojekyll"

remote=$(git remote get-url origin)
rev=$(git rev-parse --short HEAD)
tmp=$(mktemp -d)
cp -R "$out/." "$tmp/"
cd "$tmp"
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $rev"
git push -f "$remote" gh-pages
cd - >/dev/null
rm -rf "$tmp"
echo "Deployed $rev to gh-pages"
