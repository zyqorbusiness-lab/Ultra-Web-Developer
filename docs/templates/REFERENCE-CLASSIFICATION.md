# Reference classification (template)

Copy this file into a build folder as `REFERENCE-CLASSIFICATION.md` and fill one subsection per reference. The rule is
`docs/quality-gate.md` step 5: for each reference, classify its salient elements as **taken**, **adapted with the reason
named**, or **dropped with the reason named**. A difference with no cited reason is a defect to fix, not a choice.

The checker is `node tools/reference-classification.mjs <site-folder>`: it FAILs on a call outside the three, on an
adapted or dropped row with no reason, and on a reference you listed and then never classified. It WARNs, by name, when
a build has no classification at all.

Keep the table to salient elements - the ones a reviewer would notice if they changed. A row per line of CSS is noise,
and noise is how a table stops being read.

## Reference classification

### <reference name>

Where the reference came from, in one line: a study in `docs/featured-site-coverage/`, a URL with the date read, a
screenshot in the build folder.

| Element | Call | Reason |
| --- | --- | --- |
| <the salient element, in the words a reviewer would use> | taken | |
| <another element> | adapted | <the owner answer, accessibility need or product truth that changed it> |
| <another element> | dropped | <why the build does not need it> |

### <second reference name>

| Element | Call | Reason |
| --- | --- | --- |
| <element> | taken | |

## References

Every reference this build was measured against, one per line. A reference named here with no classified row above is a
FAIL, which is the point of the list: it is what stops a reference being listed and then quietly ignored.

- <reference name>
- <reference name>
