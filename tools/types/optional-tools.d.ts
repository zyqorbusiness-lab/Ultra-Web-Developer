// Declarations for the dev tools a checker imports without it being a dependency. tools/measure-bundle.mjs measures a
// bundle with esbuild and says in its own header that esbuild is installed with `npm i --no-save esbuild three@0.187.0`,
// because it exists to reproduce a number rather than to run in a build. A saved dependency would put a bundler in every
// install of this package for a tool almost nobody runs, and a @ts-expect-error would hide a real mistake in the call if
// the tool is ever used for more than this. So the surface this repo uses is declared here, once, and the type check
// reads it: build() with the options object measure-bundle passes, and nothing else.
declare module 'esbuild' {
  export interface BuildOptions {
    absWorkingDir?: string;
    entryPoints?: string[];
    bundle?: boolean;
    minify?: boolean;
    treeShaking?: boolean;
    format?: string;
    write?: boolean;
    logLevel?: string;
    external?: string[];
    alias?: Record<string, string>;
  }
  export interface BuildResult { outputFiles?: { contents: Uint8Array }[] }
  export function build(options: BuildOptions): Promise<BuildResult>;
}

// Same shape for playwright: skills/micro-interactions-and-cursor/scripts/magnetic-check.mjs says
// "run after npm install playwright" in its header, so the package is the reader's to install and
// never a dependency here. Only the launch surface that script uses is declared; everything past
// launch is the real library's own types when it is installed.
declare module 'playwright' {
  export const chromium: { launch(options?: Record<string, unknown>): Promise<any> };
}

// The page-side globals budget-check.mjs injects with addInitScript, declared so the ratchet does not count the same
// property access on every line that reads it (A733). These are the page's own objects, not the repo's: the checker
// writes them into the page before its scripts run and reads them back with page.evaluate.
interface Window {
  __perf?: { lcp: number; cls: number; long: number; longN: number; contentMs: number | null; webgl?: boolean; probing?: boolean };
  __contentReady?: Promise<void>;
}
