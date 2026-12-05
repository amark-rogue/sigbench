#!/bin/bash
cd /workspace/sigbench
node --no-warnings run-node.mjs > logs-node.txt 2>&1
for b in chromium firefox webkit; do node --no-warnings run-browsers.mjs $b > logs-$b.txt 2>&1; done
node --no-warnings cross-check.mjs chromium firefox webkit > logs-cross.txt 2>&1
echo ALLDONE >> logs-cross.txt
