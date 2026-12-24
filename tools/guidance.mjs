#!/usr/bin/env node
// Wrapper around the vendored Modern Web Guidance CLI.
// Telemetry: the upstream CLI collects anonymous usage data unless
// DISABLE_TELEMETRY=1 is set (see isTelemetryEnabled in
// guidance/skills/modern-web-guidance/modern-web.mjs). This wrapper opts out
// by default. To allow telemetry, run the CLI directly:
//   node guidance/skills/modern-web-guidance/modern-web.mjs <args>
//
// R-08: the upstream search index does not list every guide on disk, so a `search` that would miss one gets it appended,
// read from the file itself. The fallback logic is in tools/guidance-fallback.mjs.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { isMainModule } from './cross-platform.mjs';
import { GUIDES, indexGaps, withFallback } from './guidance-fallback.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const cli = join(GUIDES, 'modern-web.mjs');

if (isMainModule(import.meta.url)) {
  const args = process.argv.slice(2);
  const capture = args[0] === 'search' && args.slice(1).join(' ').trim() !== '';
  const r = spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    stdio: capture ? ['inherit', 'pipe', 'inherit'] : 'inherit',
    env: { ...process.env, DISABLE_TELEMETRY: process.env.DISABLE_TELEMETRY ?? '1' },
  });
  if (!capture) process.exit(r.status ?? 1);
  const raw = String(r.stdout || '').trim();
  let results = [];
  let asArray = false;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) { results = parsed; asArray = true; } else results = [parsed];
  } catch {
    try { results = raw.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)); } catch { process.stdout.write(String(r.stdout || '')); process.exit(r.status ?? 1); }
  }
  const merged = withFallback(results, indexGaps(), args.slice(1).join(' '));
  if (asArray) console.log(JSON.stringify(merged));
  else for (const item of merged) console.log(JSON.stringify(item));
  process.exit(r.status ?? 0);
}
