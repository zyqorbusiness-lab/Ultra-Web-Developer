#!/bin/bash
# push.sh: the one-script push flow for this repo. Edits belong in the same invoking script BEFORE this call,
# so a failed edit aborts the line and no push happens (set -euo pipefail there too).
# usage: bash tools/push.sh "<commit message>" <claimed-path-1> [claimed-path-2 ...]
# env: GH_TOKEN or GH_TOKEN_FILE (default /tmp/newtok), GIT_AUTHOR_NAME/EMAIL, GATE_LOG (default /tmp/gate.txt)
set -euo pipefail
cd "$(dirname "$0")/.."
MSG="$1"; shift
node tools/build-llms.mjs > /dev/null || { echo "ABORT: build-llms failed (stderr above)" >&2; exit 1; }
echo "=== git status --short ==="; git status --short
BAD=$(git status --short | grep '^??' | sed 's/^?? //' | grep -vxE '(skills|tools|tests|docs|showcase|components|guidance|vendor|examples|\.github|\.githooks)/.*' | grep -vxE '(AGENTS|BUILD-RULES|CHANGELOG|CODE_OF_CONDUCT|CONTRIBUTING|CREDITS|DESIGN|NOTICE|README|ROADMAP|SECURITY|SKILL|START-HERE|WORKFLOW)\.md|LICENSE|package(-lock)?\.json|llms(-full)?\.txt|favicon\.svg(\.credit\.json)?|\.gitignore' || true)
[ -z "$BAD" ] || { echo "ABORT: untracked paths outside the known set:" >&2; echo "$BAD" >&2; exit 1; }
git add -A
echo "=== staged diff ==="; git diff --cached --stat | tail -15
for p in "$@"; do
  git diff --cached --name-only | awk -v p="$p" 'index($0, p) == 1 && (length($0) == length(p) || substr($0, length(p) + 1, 1) == "/") { f=1 } END { exit !f }'     || { echo "ABORT: claimed path $p not in staged diff" >&2; exit 1; }
done
GATE_LOG="${GATE_LOG:-/tmp/gate.txt}"
if ! node tools/repo-gate.mjs > "$GATE_LOG" 2>&1; then tail -8 "$GATE_LOG"; echo GATE-FAIL; exit 1; fi
tail -3 "$GATE_LOG"
git -c user.email="${GIT_AUTHOR_EMAIL:-tab@z9.local}" -c user.name="${GIT_AUTHOR_NAME:-Tab}" commit -qm "$MSG"
TOKEN="${GH_TOKEN:-$(cat "${GH_TOKEN_FILE:-/tmp/newtok}")}"
B=$(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)
git -c "http.extraheader=Authorization: Basic $B" push -q origin main
git -c "http.extraheader=Authorization: Basic $B" fetch -q origin main
echo "PUSHED $(git rev-parse --short HEAD) = origin $(git ls-remote origin main | cut -c1-7)"
echo "=== origin/main~1..origin/main ==="; git diff --stat origin/main~1..origin/main | tail -12
