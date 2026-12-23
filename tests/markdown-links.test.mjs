// A link shown as syntax is not a link a document makes. validate.mjs used to scan every `](...)` in every .md file,
// including the ones inside fenced code blocks, so a page that demonstrated the brief format - which is most of the
// skill docs - was reported as having a broken link it never made (A631). Both directions are proved here: the code is
// dropped, and a real link beside it is still read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stripCode, relativeLinks } from '../tools/markdown-links.mjs';

test('a link inside a fenced block is not a link the document makes', () => {
  const md = ['# Doc', '', 'Example:', '', '```md', '[the brief](does-not-exist.md)', '```', '', '[real](exists.md)'].join('\n');
  assert.deepEqual(relativeLinks(md), ['exists.md']);
});

test('a tilde fence and a longer fence are both fences', () => {
  const md = ['~~~', '[a](no-a.md)', '~~~', '', '````md', '[b](no-b.md)', '````', '', '[real](yes.md)'].join('\n');
  assert.deepEqual(relativeLinks(md), ['yes.md']);
});

test('a link inside an inline code span is not a link either', () => {
  assert.deepEqual(relativeLinks('Use `[text](path.md)` for that. [real](real.md)'), ['real.md']);
  assert.deepEqual(relativeLinks('Two spans `[a](a.md)` and `[b](b.md)`, no link.'), []);
});

test('a real broken link is still reported, which is the point of the check', () => {
  assert.deepEqual(relativeLinks('See [the register](docs/ISSUE-REGISTER.md) and [gone](missing/x.md).'),
    ['docs/ISSUE-REGISTER.md', 'missing/x.md']);
});

test('external, mailto, tel and anchor targets are not this check', () => {
  assert.deepEqual(relativeLinks('[a](https://x.example/y.md) [b](mailto:x@y.z) [c](tel:+1) [d](#section) [e](local.md)'), ['local.md']);
});

test('the reading is shallow and says so: an unclosed fence swallows the rest of the file', () => {
  const md = ['```', '[a](a.md)', '', '[b](b.md)'].join('\n');
  assert.deepEqual(relativeLinks(md), [], 'an unclosed fence is read to the end rather than guessed at');
  assert.equal(stripCode('no code here [x](x.md)'), 'no code here [x](x.md)');
});
