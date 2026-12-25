// Declarations for the globals this repo's own probes put on the page they are checking. A checker that walks a site
// leaves state on `window` between two evaluate calls - a candidate list, a WebGL census, a screenshot helper - and the
// DOM lib cannot know about any of it. These are not browser APIs and not a library's surface: every member below is
// assigned by this repo's own code (skills/taste-skill/scripts/consistency.mjs), so declaring them states what that code
// already does rather than promising something the compiler cannot see.
//
// Every member is optional because the probes read before they write and delete some of them when they finish; a
// declaration that made them required would be a claim the code contradicts. `any` appears only where the value is a
// heterogeneous record list whose entries are built by different probes (a canvas census, a screenshot diff), and the
// comment on that member says so rather than leaving the reader to guess.
declare global {
  interface Window {
    /** the WebGL context census (consistency.mjs __ccgl): one record per context the page asked for */
    __ccgl?: {
      cap: number;
      /** heterogeneous per-context records, built by the census itself; shapes differ by whether the context was refused */
      list: any[];
      peak: number;
      peakAt: any[];
      asked: number;
      refused: number;
      evicted: number;
      prodAsked: number;
      prodRefused: number;
      /** the shader sources the census captured, and the ones that failed to compile or link */
      shaders?: { src: string; host?: string }[];
      fails?: { kind: string; log: string; host?: string }[];
      /** the canvases whose context was refused, so a later probe can tell a refusal from an empty frame */
      refusedEls?: WeakSet<Element>;
    };
    /** set once a probe has read the page's declared scenes and colours, so a second walk does not repeat it */
    __ccDeclared?: { scenes: Set<any>; colours: Set<any> };
    /** the smooth-scroll library the page may have installed (Lenis), if it did: the instance, and the constructor
     *  teardown.mjs reads as window.Lenis to tell a page that ships the library from one that merely uses it */
    lenis?: { scrollTo?: (y: number, opts?: Record<string, unknown>) => unknown };
    Lenis?: new (...args: any[]) => { scrollTo?: (y: number, opts?: Record<string, unknown>) => unknown };
    __lenis?: { scrollTo?: (y: number, opts?: Record<string, unknown>) => unknown };
    /** the probe's own helper bag on the page: scrollTo and the page readers the checks call by name */
    __cc?: Record<string, any>;
    /** the section boxes a tiling probe measured, read back by the next evaluate call */
    __tilesSecs?: Element[];
    /** the fixed and sticky elements found before the scroll, and the candidates the probe considered */
    __vxCands?: Element[];
    __vxFixed?: Element[];
    /** the intersection-observer records a probe collected, and the guard that stops it collecting twice */
    __ccio?: { list: any[] };
    /** the focus-probe state: the look it scored with, the elements it will compare, and the element it started on */
    __bx?: { look: (el: Element) => any; rest: Map<Element, any>; main?: Element | null };
    /** the screenshot helper the visual probes install: decode a JPEG, keep it, compare two, diff their rectangles */
    __h?: {
      use(key: string, b64: string): Promise<boolean>;
      keep(key: string, b64: string): Promise<boolean>;
      stats(key: string, items: any): any;
      diff(a: string, b: string, rects: any): any;
      diffH(a: string, b: string, items: any, t?: number): any;
      grade(key: string, rects: any): any;
      flat(key: string, items: any): any;
      ground(key: string, items: any): any;
      inkRange(key: string, rects: any): any;
      crop(key: string, reg: any, rects: any): any;
      moving(a: string, b: string, c: string, vw: number, vh: number, both: boolean): any;
    };
  }
}

export {};
