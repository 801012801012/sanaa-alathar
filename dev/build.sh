#!/bin/bash
cd ~/bank
for f in general recycle tech agri clean writers quran recite poets arts; do
 [ -f $f.txt ] || continue
 { echo "window.BANK_RAW=window.BANK_RAW||{};BANK_RAW.$f=\`"; grep -v '^\s*$' $f.txt; echo '`;'; } > ~/site/data/q-$f.js
done
