#!/bin/bash
# build, commit and push the current state, print the commit:  scripts/push.sh "what is different to the eye"
# always adds a commit on top. The state the owner approved (the meadow, 51abbf4) is never replaced.
cd "$(dirname "$0")/.." && node scripts/build.mjs && git add -A && git commit -q -m "${1:?say what is different}" && git push -q origin HEAD 2>&1 | grep -v "^remote" | tail -2; git rev-parse HEAD
