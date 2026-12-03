#!/bin/sh
# 빌드 결과(dist)와 모바일 미리보기 페이지를 gh-pages 브랜치로 올립니다.
set -e
ROOT=$(cd "$(dirname "$0")" && pwd)
cd "$ROOT"
npm run build
cp preview-mobile.html dist/preview-mobile.html
TMP=$(mktemp -d)
cp -r dist/. "$TMP"/
cd "$TMP"
git init -q
git checkout -q -b gh-pages
git add -A
git -c user.name="lilyorrose" -c user.email="lilyorrose@users.noreply.github.com" commit -qm "deploy: $(date '+%Y-%m-%d %H:%M')"
git push -f "https://github.com/lilyorrose/academy-ai-demo.git" gh-pages
cd /
rm -rf "$TMP"
echo "deployed to gh-pages"
