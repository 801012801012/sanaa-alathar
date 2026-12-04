#!/bin/bash
set -e
T=$(cat /home/sandbox/.vault/github-token-tab-go-3-3abc32/password)
cd ~/site
[ -d .git ] || { git init -q -b main; git config user.email "sanaa@users.noreply.github.com"; git config user.name "sanaa"; }
git add -A; git commit -qm "${1:-update}" || true
AUTH=$(printf 'x-access-token:%s' "$T" | base64 -w0)
git -c http.extraheader="Authorization: Basic $AUTH" push -q https://github.com/801012801012/sanaa-alathar.git main --force 2>&1 | sed "s/$T/***/g"
echo pushed
