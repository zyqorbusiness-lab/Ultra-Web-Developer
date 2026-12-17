// Declarations for the one dev tool a checker imports without it being a dependency. tools/measure-bundle.mjs measures a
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
