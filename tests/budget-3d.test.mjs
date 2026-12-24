// A731: on a host with no GPU, time-to-content on a 3D page measures the software rasteriser, not the page, so it is
// reported as INFO instead of judged. The rule lives in budget-3d.mjs so it can be pinned here without a browser; the
// fixture site that used to prove a cover fails the gate is unchanged and still fails on a 2D page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { judgesContent } from '../skills/performance-desktop-max-and-mobile/scripts/budget-3d.mjs';

test('a 3D page on a software-rendered host is not judged on content ms', () => {
  for (const gl of ['Google SwiftShader', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)', 'llvmpipe (LLVM 15.0.7, 256 bits)', 'Software Rasterizer']) {
    assert.equal(judgesContent({ bytes3d: 1024, gl }), false, gl);
    // a model built in code ships no 3D bytes: the page's own WebGL context is the signal there
    assert.equal(judgesContent({ bytes3d: 0, usesGL: true, gl }), false, gl);
  }
});

test('a 3D page on real hardware is judged, because the number is about the page there', () => {
  for (const gl of ['Apple M2', 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)', 'Mesa Intel(R) UHD Graphics 620']) {
    assert.equal(judgesContent({ bytes3d: 1024, usesGL: true, gl }), true, gl);
  }
});

test('a page that never touches WebGL is judged on any host: nothing in it waits on a GPU', () => {
  assert.equal(judgesContent({ bytes3d: 0, usesGL: false, gl: 'Google SwiftShader' }), true);
  assert.equal(judgesContent({ bytes3d: undefined, gl: 'llvmpipe' }), true);
});

test('an unreported renderer does not buy an exemption', () => {
  assert.equal(judgesContent({ bytes3d: 4096, gl: '' }), true);
  assert.equal(judgesContent({ bytes3d: 4096, gl: null }), true);
});
