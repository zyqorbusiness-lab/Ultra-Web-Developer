#!/bin/bash
# push.sh: the one-script push flow for this repo. Edits belong in the same invoking script BEFORE this call,
# so a failed edit aborts the line and no push happens (set -euo pipefail there too).
# usage: bash tools/push.sh "<commit message>" <claimed-path-1> [claimed-path-2 ...]
# env: GH_TOKEN or GH_TOKEN_FILE (default /tmp/newtok), GIT_AUTHOR_NAME/EMAIL, GATE_LOG (default /tmp/gate.txt)
set -euo pipefail
cd "$(dirname "$0")/.."
# A bare `git push` in this clone must be gated as well, and the pre-push hook only runs when core.hooksPath
# points at .githooks. Some environments set it to /dev/null, so the one proper push repairs it for every push
# that follows. This is the mechanical half of "push through this script": after one run, going around it is caught.
git config core.hooksPath .githooks
HOOKS=$(git config --get core.hooksPath || true)
if [ "$HOOKS" = ".githooks" ]; then
  echo "hooks: core.hooksPath = .githooks, a bare push in this clone is gated too"
else
  echo "hooks: WARNING the effective core.hooksPath is '${HOOKS}' - the repo config was set to .githooks but something" >&2
  echo "  outranks it (GIT_CONFIG_PARAMETERS or GIT_CONFIG_COUNT in this environment). No pre-push hook will run, so a" >&2
  echo "  bare git push in this clone is NOT gated. Push through this script only." >&2
fi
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
if ! node tools/changelog-claim.mjs; then
  git reset --soft HEAD~1
  echo "ABORT: the claim check failed on the commit itself (staged mode can pass where a pushed range fails)." >&2
  echo "The commit is undone, your changes are still staged. Fix the bullet and run this script again." >&2
  exit 1
fi
# The token never goes on a command line: argv is readable by every process on the box, and this is the owner's
# GitHub account. git reads it from a throwaway credential helper that cats the token file itself, so only a path
# travels in the environment. The helper and any temp copy are removed on exit, including on a failed push.
TOKEN_FILE="${GH_TOKEN_FILE:-/tmp/newtok}"
CLEANUP=""
if [ ! -f "$TOKEN_FILE" ]; then
  [ -n "${GH_TOKEN:-}" ] || { echo "ABORT: no token at $TOKEN_FILE and GH_TOKEN is unset" >&2; exit 1; }
  TOKEN_FILE="$(mktemp)"; CLEANUP="$TOKEN_FILE"
  ( umask 077; printf '%s' "$GH_TOKEN" > "$TOKEN_FILE" )
fi
CRED="$(mktemp)"; CLEANUP="$CRED $CLEANUP"
trap 'rm -f $CLEANUP' EXIT
{
  echo '#!/bin/sh'
  echo 'printf "username=x-access-token\n"'
  echo 'printf "password=%s\n" "$(cat "$GH_TOKEN_FILE")"'
} > "$CRED"
chmod 700 "$CRED"
export GH_TOKEN_FILE="$TOKEN_FILE" GIT_TERMINAL_PROMPT=0
git -c credential.helper="$CRED" push -q origin main
git -c credential.helper="$CRED" fetch -q origin main
echo "PUSHED $(git rev-parse --short HEAD) = origin $(git -c credential.helper="$CRED" ls-remote origin main | cut -c1-7)"
echo "=== origin/main~1..origin/main ==="; git diff --stat origin/main~1..origin/main | tail -12
