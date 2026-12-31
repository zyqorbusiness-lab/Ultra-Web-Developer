#!/bin/bash
# push.sh: the one-script push flow for this repo. Edits belong in the same invoking script BEFORE this call,
# so a failed edit aborts the line and no push happens (set -euo pipefail there too).
# usage: bash tools/push.sh "<commit message>" <claimed-path-1> [claimed-path-2 ...]
#        bash tools/push.sh --push-only      push commits that already exist on a clean tree with a gate log for that
#                                            exact tree; no staging, no commit, no edits.
#                                            It cannot push without a gate log for this tree. That is the whole claim: the
#                                            log is a plain file written by the same account that pushes, so the check
#                                            proves the file says PASS for this tree, not that the gate ran on it. It stops
#                                            the accidental push and the hand-replicated push; it does not stop someone who
#                                            writes the log by hand.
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
# --- which branch actually moves ----------------------------------------------------------------------
# A default must not be able to move a branch nobody named. REFSPEC is <src> or <src>:<dst>; the destination is
# the branch that moves, and that is what these guards judge. Without a REFSPEC the destination is the branch
# checked out here, never main.
ALLOW_MAIN=0; ALLOW_MISMATCH=0; DRY_RUN=0
for a in "$@"; do
  case "$a" in
    --allow-main) ALLOW_MAIN=1 ;;
    --allow-branch-mismatch) ALLOW_MISMATCH=1 ;;
    --dry-run) DRY_RUN=1 ;;
  esac
done
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
TARGET_REF="${REFSPEC:-$CURRENT_BRANCH}"
TARGET_BRANCH="${TARGET_REF##*:}"; TARGET_BRANCH="${TARGET_BRANCH#refs/heads/}"
if [ "$TARGET_BRANCH" = main ] && [ "$ALLOW_MAIN" != 1 ]; then
  echo "ABORT: this push would move main, which is the owner's branch. Nothing pushes there by default; pass" >&2
  echo "  --allow-main only when the owner has asked for it." >&2; exit 1
fi
if [ "$TARGET_BRANCH" != "$CURRENT_BRANCH" ] && [ "$ALLOW_MISMATCH" != 1 ]; then
  echo "ABORT: this push would move $TARGET_BRANCH while $CURRENT_BRANCH is checked out. Pass" >&2
  echo "  --allow-branch-mismatch only when that is deliberate." >&2; exit 1
fi
echo "push target: refs/heads/$TARGET_BRANCH (checked out here: $CURRENT_BRANCH)"
if [ "$DRY_RUN" = 1 ]; then
  BEFORE_DRY=$(git rev-parse --short "origin/$TARGET_BRANCH" 2>/dev/null || echo absent)
  echo "dry run: would push $(git rev-parse --short HEAD) -> refs/heads/$TARGET_BRANCH (origin/$TARGET_BRANCH now $BEFORE_DRY); nothing was pushed"
  exit 0
fi

# --push-only: push a batch that was committed and gated in earlier runs. A hand-replicated push is a step nobody can
# review, so this path exists, and it refuses unless the tree is clean and the gate log on disk is a PASS for the exact
# tree HEAD holds - the gate log is the whole point of it.
PUSH_ONLY=0
if [ "${1:-}" = "--push-only" ]; then
  # Resolved before anything reads it: the banner below names the source, and under `set -u` an unset REFSPEC there is
  # an unbound variable rather than a default (found by running it, not by reading it).
  REFSPEC="${REFSPEC:-$CURRENT_BRANCH}"
  DIRTY=$(git status --porcelain)
  [ -z "$DIRTY" ] || { printf 'ABORT: --push-only pushes commits and does not make them; the tree is not clean:\n%s\n' "$DIRTY" >&2; exit 1; }
  # The gate's tree key is a hash of HEAD plus the staged and unstaged diffs plus untracked files, not the git tree
  # object, so it has to be asked for rather than derived: repo-gate --print-tree prints the key for the current state.
  HEAD_TREE=$(npm run --silent repo-gate -- --print-tree | tail -1)
  GATE_LOG="${GATE_LOG:-/tmp/gate.txt}"
  [ -f "$GATE_LOG" ] || { echo "ABORT: no gate log at $GATE_LOG - run npm run repo-gate first" >&2; exit 1; }
  grep -q 'MEASURE-ONLY RUN' "$GATE_LOG" && { echo "ABORT: the gate log at $GATE_LOG is a measure-only run - it enforces no budgets, so it is not a verdict" >&2; exit 1; }
  grep -q '^repo-gate: PASS' "$GATE_LOG" || { echo "ABORT: the gate log at $GATE_LOG does not say PASS: $(tail -1 "$GATE_LOG")" >&2; exit 1; }
  LOGGED_TREE=$(grep -o 'on tree [0-9a-f]\{7,\}' "$GATE_LOG" | tail -1 | awk '{print $3}')
  [ -n "$LOGGED_TREE" ] || { echo "ABORT: the gate log names no tree hash, so it cannot be tied to HEAD" >&2; exit 1; }
  case "$HEAD_TREE" in "$LOGGED_TREE"*) ;; *) echo "ABORT: the gate log is a PASS for tree $LOGGED_TREE and HEAD holds $HEAD_TREE; re-run the gate on this tree" >&2; exit 1;; esac
  # Built on the branch that is actually there: a push of an unrelated or stale base fails at the remote with a
  # non-fast-forward, which reads like a permissions problem. Refuse here, where the message can say what is wrong.
  git merge-base --is-ancestor origin/main HEAD || { echo "ABORT: origin/main is not an ancestor of HEAD; this branch was built on a base that is no longer in main. Rebase onto origin/main before pushing." >&2; exit 1; }
  AHEAD=$(git rev-list --count origin/main..HEAD)
  [ "$AHEAD" -gt 0 ] || { echo "ABORT: HEAD has no commits ahead of origin/main, nothing to push" >&2; exit 1; }
  BRANCH=$(git rev-parse --abbrev-ref HEAD)
  echo "push-only: tree $HEAD_TREE gated PASS, $AHEAD commit(s) ahead of origin/main, pushing ${REFSPEC%%:*} -> $TARGET_BRANCH"
  PUSH_ONLY=1
fi

# C354: git add -A stages symlinks, and a symlink is never content this repo ships - a node_modules link made to reuse an
# install reached a release branch exactly this way. Refuse after staging and name the path.
refuse_staged_symlinks() {
  BAD_LINKS=$(git diff --cached --raw | awk '$1 ~ /^:120000/ || $2 ~ /^120000/ { sub(/^[^\t]*\t/, ""); print }')
  if [ -n "$BAD_LINKS" ]; then
    echo "ABORT: staged symlink(s); a link is not content this repo ships:" >&2
    echo "$BAD_LINKS" | sed 's/^/  /' >&2
    echo "$BAD_LINKS" | while IFS= read -r BAD_ONE; do git rm --cached -q -- "$BAD_ONE" 2>/dev/null || true; done
    echo "unstaged: $(echo "$BAD_LINKS" | tr '\n' ' ')" >&2
    echo "remove the link itself, or exclude it, then push again." >&2
    exit 1
  fi
}

if [ "$PUSH_ONLY" = 0 ]; then
MSG="$1"; shift
node tools/build-llms.mjs > /dev/null || { echo "ABORT: build-llms failed (stderr above)" >&2; exit 1; }
echo "=== git status --short ==="; git status --short
BAD=$(git status --short | grep '^??' | sed 's/^?? //' | grep -vxE '(skills|tools|tests|docs|showcase|components|guidance|vendor|examples|\.github|\.githooks)/.*' | grep -vxE '(AGENTS|BUILD-RULES|CHANGELOG|CODE_OF_CONDUCT|CONTRIBUTING|CREDITS|DESIGN|NOTICE|README|SECURITY|SKILL|START-HERE|WORKFLOW)\.md|LICENSE|package(-lock)?\.json|llms(-full)?\.txt|favicon\.svg(\.credit\.json)?|\.gitignore' || true)
[ -z "$BAD" ] || { echo "ABORT: untracked paths outside the known set:" >&2; echo "$BAD" >&2; exit 1; }
git add -A
refuse_staged_symlinks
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
fi

# The push itself, shared by both paths. The token never goes on a command line.
push_head() {
  REFSPEC="${1:-main}"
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
  # The remote name lives here and only here: the push, both ls-remote reads, the fetch and the upstream step below all
  # name this variable, so the upstream cannot be recorded against a different remote than the one the push went to (C372).
  REMOTE="origin"
  # The destination is the branch the guards above judged, and it is printed with the remote's value for that ref
  # before and after, because "the push arrived" and "the branch I meant moved" are different questions and this
  # script once answered only the first.
  DEST_BRANCH="${REFSPEC##*:}"; DEST_BRANCH="${DEST_BRANCH#refs/heads/}"
  # The source is the refspec's left side, or HEAD when the refspec is a bare branch. Comparing the destination to
  # `HEAD` is only the right question when HEAD is what was pushed: a deliberate `other:repair/x` push moves the
  # remote to `other`, and comparing it to HEAD then reports a failure after a push that worked (C314).
  SRC="${REFSPEC%%:*}"; [ "$SRC" = "$REFSPEC" ] && SRC="HEAD"
  BEFORE=$(git -c credential.helper="$CRED" ls-remote "$REMOTE" "refs/heads/$DEST_BRANCH" | cut -c1-7); BEFORE="${BEFORE:-absent}"
  if [ "$REFSPEC" = "$DEST_BRANCH" ]; then
    git -c credential.helper="$CRED" push -q "$REMOTE" "$REFSPEC"
  else
    git -c credential.helper="$CRED" push -q "$REMOTE" "$REFSPEC"
  fi
  git -c credential.helper="$CRED" fetch -q "$REMOTE" "$DEST_BRANCH" 2>/dev/null || true
  AFTER=$(git -c credential.helper="$CRED" ls-remote "$REMOTE" "refs/heads/$DEST_BRANCH" | cut -c1-7); AFTER="${AFTER:-absent}"
  LOCAL=$(git rev-parse --short "$SRC")
  # The local gate judges <upstream>..HEAD, which is the range CI judges, and it falls back to origin/main when a branch has no
  # upstream - a wider range, in which an earlier bullet on the branch already names the file this commit forgot. That is how A704
  # passed the gate and failed the claim check on CI (A706). So the first push of a branch sets the upstream, once, and every gate
  # run after it judges the same range the next push will. The decision lives in tools/upstream.sh because it has to be run to be
  # judged: this line used to swallow the set-upstream's failure and print that it had worked (C372), and the test that guarded it
  # read this file's text instead of running it (C373). The ref it is handed is composed from $REMOTE, the same variable the push,
  # the fetch and both ls-remote reads use, so the upstream cannot name a remote the push did not go to.
  bash tools/upstream.sh "$REMOTE/$DEST_BRANCH" "$DEST_BRANCH" "$CURRENT_BRANCH"
  echo "destination ref: refs/heads/$DEST_BRANCH   remote before: $BEFORE   remote after: $AFTER   local $SRC: $LOCAL"
  [ "$AFTER" = "$LOCAL" ] || { echo "ABORT: refs/heads/$DEST_BRANCH holds $AFTER on the remote, not the pushed source $SRC ($LOCAL)" >&2; exit 1; }
  echo "=== origin/$DEST_BRANCH~1..origin/$DEST_BRANCH ==="; git diff --stat "origin/$DEST_BRANCH~1..origin/$DEST_BRANCH" 2>/dev/null | tail -12 || true
  echo "MOVED BRANCH: $DEST_BRANCH is now $AFTER on the remote"
}
push_head "${REFSPEC:-$CURRENT_BRANCH}"

