#!/bin/bash
# upstream.sh: after a push, point the checked-out branch at the ref that push moved, once, and say what actually
# happened. A706 made this the step that keeps the local gate and CI judging the same range: the gate asks git for the
# branch's upstream and judges <upstream>..HEAD, and falls back to origin/main, a wider range, when there is none.
#
# It is a script of its own because the decision has to be RUN to be judged (C373). The first version of this step lived
# inline in tools/push.sh, swallowed its own failure with `|| true` and printed "now tracks origin/<branch>" whatever git
# answered (C372), and the test meant to hold it read push.sh's source text, which passes with the guard inverted inside
# the line. Here a test runs the real code against a real repo and asks git what the upstream is afterwards.
#
# usage: bash tools/upstream.sh <tracking-ref> <pushed-branch> <checked-out-branch>
#   <tracking-ref> is the ref the push moved as this clone names it, composed by the caller from the remote the push
#   actually went to (tools/push.sh: "$REMOTE/$DEST_BRANCH"), so the upstream cannot name a different remote than the push.
#   Exits 0 in every case: the push has already landed by the time this runs, so a failed upstream step is reported, not
#   turned into a failed push. Success goes to stdout, the failure to stderr, so the two are never the same line.
set -uo pipefail
TRACKING="${1:?usage: bash tools/upstream.sh <tracking-ref> <pushed-branch> <checked-out-branch>}"
PUSHED="${2:?usage: bash tools/upstream.sh <tracking-ref> <pushed-branch> <checked-out-branch>}"
CURRENT="${3:?usage: bash tools/upstream.sh <tracking-ref> <pushed-branch> <checked-out-branch>}"

# Only when the ref the push moved is the branch checked out here: an upstream belongs to this working copy's branch, so a
# deliberate `other:repair/x` push must not point it at a branch this copy never built.
if [ "$PUSHED" != "$CURRENT" ]; then
  echo "upstream: this push moved $PUSHED and $CURRENT is checked out here, so $CURRENT's upstream is untouched"
  exit 0
fi

# A branch that already has an upstream was set deliberately, by the owner or by an earlier run of this script, and a
# later push never moves it.
EXISTING=$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null || true)
if [ -n "$EXISTING" ]; then
  echo "upstream: $CURRENT already tracks $EXISTING, left as it was"
  exit 0
fi

if ERR=$(git branch --quiet --set-upstream-to="$TRACKING" "$CURRENT" 2>&1); then
  echo "upstream: $CURRENT now tracks $TRACKING, so the local gate judges the push range from here on"
else
  {
    echo "upstream: WARNING $CURRENT does not track $TRACKING, so the local gate will judge origin/main..HEAD, a wider"
    echo "  range than the one this push was judged on. git said: ${ERR:-nothing}"
    echo "  set it by hand: git branch --set-upstream-to=$TRACKING $CURRENT"
  } >&2
fi
exit 0
