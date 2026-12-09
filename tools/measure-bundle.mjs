#!/usr/bin/env node
// measure-bundle.mjs: reproduces the ADVANCED-stack number quoted in premium-tiers-normal-advanced-premium.
// Bundles showcase/humdinger/js/scene.js + GLTFLoader + meshopt decoder + GSAP + ScrollTrigger + Lenis with esbuild
// (minify, tree-shaking on, three.js 0.187.0 unminified source), then prints gzip -6 size (1 KB = 1000 B).
// Needs, not saved to package.json:  npm i --no-save esbuild three@0.187.0
import { writeFileSync, unlinkSync, existsSync } from 'node:fs'; import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path';
// Paths anchor to the repo root (this tool's parent folder), never the caller's working directory.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
if (!existsSync(join(ROOT, 'node_modules/esbuild')) || !existsSync(join(ROOT, 'node_modules/three/build/three.module.js'))) { console.error('run first: npm i --no-save esbuild three@0.187.0'); process.exit(2); }
const { build } = await import('esbuild');
const entry = join(ROOT, '_measure_entry.mjs');
writeFileSync(entry, `import './showcase/humdinger/js/scene.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import './vendor/gsap.min.js'; import './vendor/ScrollTrigger.min.js'; import './vendor/lenis.min.js';
window.__keep = [GLTFLoader, MeshoptDecoder];\n`);
let over = false;
try {
  const r = await build({ absWorkingDir: ROOT, entryPoints: [entry], bundle: true, minify: true, treeShaking: true, format: 'esm', write: false, logLevel: 'error',
    alias: { three: join(ROOT, 'node_modules/three/build/three.module.js'), 'three/addons': join(ROOT, 'node_modules/three/examples/jsm') } });
  const raw = r.outputFiles[0].contents; const gz = gzipSync(Buffer.from(raw), { level: 6 }).length;
  console.log(`raw ${raw.length} B, gzip-6 ${gz} B (${(gz / 1000).toFixed(1)} KB) vs ADVANCED budget 250 KB: ${gz > 250000 ? 'OVER' : 'within'}`);
  over = gz > 250000;
} finally { unlinkSync(entry); }
process.exit(over ? 1 : 0);
