# Fix and retest loop

Order of judgement for any fix (adapted from the fix-verification discipline in Strix; own wording):

1. The state is classified correctly: vulnerable, already safe, or unproven.
2. The fix closes the whole boundary, not just the one request that was found.
3. The legitimate flow still works (write the example that must keep passing before you edit).
4. The repository's own checks pass.
5. The change follows the codebase's own conventions and helpers.
6. The patch holds only what 1 to 5 need.

Never trade an earlier item for a later one. A tidy patch that leaves the boundary open is a failure.

## Steps

1. State the invariant in one sentence.
2. Find the narrowest place to enforce it (usually the data-access function or a mounted middleware, not each handler).
3. Coverage inventory: list the route, every sibling that loads the same resource, every other transport, job and export that changes the same state. After the patch, quote the enforcing line for each entry. A guard that only authenticates does not count as enforcing object ownership. A shared helper counts only if you can quote the line in it that reads the caller and compares it to the object.
4. Write the regression test first and watch it fail on the old code. For access control the test is: actor X requests object Y and gets the denied status, and a read-back shows nothing changed.
5. Apply the fix. Run the legitimate-flow example, the regression test, the matrix and the repo's tests.
6. Retest the lanes that touched the same state, plus the siblings from step 3. Cover other input shapes in the fixture tests (types, arrays, duplicate keys, other verbs) and re-read the code for the same shape.
7. If any case still fails, go back to step 2. Do not stop at "mostly fixed".
8. Rotate credentials that could have been exposed. Invalidate sessions if tokens or session logic were affected.
9. Record: finding, root cause, fix commit, tests added, siblings checked, what remains unverified.

## Withhold the fix when

You cannot state the invariant, cannot reproduce the original failing case, or cannot run the tests. Report the finding as needs_validation with the exact missing fact instead of shipping a guess.

## Repeat

Run the whole gate again after fixes cluster in one area, and before every production release. Findings from the last run that were fixed become permanent regression tests.
