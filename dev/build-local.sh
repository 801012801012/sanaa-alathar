#!/bin/bash
set -e
cd "$(dirname "$0")/.."
for f in dev/*.txt; do
  n=$(basename "$f" .txt)
  { echo "window.BANK_RAW=window.BANK_RAW||{};BANK_RAW.$n=\`"; grep -v '^\s*$' "$f"; echo '`;'; } > "data/q-$n.js"
done
echo built
