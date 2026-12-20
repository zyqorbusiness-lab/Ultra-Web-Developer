// Types for the one surface a checked script imports from fx.js:
// skills/taste-skill/scripts/start.mjs uses color.* and nothing else. fx.js itself is a browser
// asset that is not typechecked (it would bring its whole DOM/WebGL surface into the skills
// project); this declaration is the contract start.mjs is checked against, and it matches the
// implementations in fx.js (hex strings in, hex strings / OKLab triples out).
export declare const color: {
  rgb(c: string | number[]): number[];
  hex(c: string | number[]): string;
  lab(c: string | number[]): number[];
  fromLab(lab: number[]): string;
  lch(c: string | number[]): number[];
  fromLch(lch: number[]): string;
  mix(a: string, b: string, t?: number): string;
  lighten(c: string, d?: number): string;
  darken(c: string, d?: number): string;
  saturate(c: string, k?: number): string;
  adjust(c: string, opts?: { l?: number; c?: number; h?: number }): string;
  withLightness(c: string, L: number): string;
  luminance(c: string | number[]): number;
  contrast(a: string, b: string): number;
  isDark(c: string): boolean;
  chroma(c: string): number;
  hueDistance(a: string, b: string): number;
  readable(bg: string, ...candidates: string[]): string;
  vec3(c: string | number[]): number[];
  labVec(c: string | number[]): number[];
};
