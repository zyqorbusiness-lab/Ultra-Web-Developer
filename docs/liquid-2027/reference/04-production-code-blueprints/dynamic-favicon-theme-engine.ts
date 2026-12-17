/**
 * Chameleon Theme + Real-Time Glossy Favicon Engine (2027 Craft)
 * Zero dependencies. Reuses one 64x64 offscreen canvas to prevent GC churn.
 */

export interface ColorWorld {
  id: string;
  stageBg: string;
  stageBgDeep: string;
  inkPrimary: string;
  inkSecondary: string;
  accentCta: string;
  accentCtaText: string;
  glassBg: string;
  glassBorder: string;
  shadowTint: string;
  faviconCore: string;
  showEyes?: boolean;
}

let faviconCanvas: HTMLCanvasElement | null = null;
let lastFaviconUpdate = 0;

function getOrCreateFaviconLink(): HTMLLinkElement {
  let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    document.head.appendChild(link);
  }
  return link;
}

/**
 * Draws a glossy translucent 3D jelly orb onto a 64x64 canvas and updates the browser tab icon.
 */
export function updateGlossyFavicon(coreHex: string, showEyes = true): void {
  if (typeof document === "undefined") return;

  const now = performance.now();
  if (now - lastFaviconUpdate < 120) return;
  lastFaviconUpdate = now;

  if (!faviconCanvas) {
    faviconCanvas = document.createElement("canvas");
    faviconCanvas.width = 64;
    faviconCanvas.height = 64;
  }

  const ctx = faviconCanvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, 64, 64);

  // 1. Main glossy sphere body
  const bodyGrad = ctx.createRadialGradient(24, 20, 6, 32, 32, 28);
  bodyGrad.addColorStop(0, "#ffffff");
  bodyGrad.addColorStop(0.24, coreHex);
  bodyGrad.addColorStop(1, coreHex);

  ctx.beginPath();
  ctx.arc(32, 32, 27, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // 2. Subtle bottom inner shade for 3D volume
  const shadeGrad = ctx.createLinearGradient(0, 12, 0, 60);
  shadeGrad.addColorStop(0, "rgba(0,0,0,0)");
  shadeGrad.addColorStop(1, "rgba(0,0,0,0.28)");
  ctx.fillStyle = shadeGrad;
  ctx.fill();

  // 3. Crisp top-left specular crescent highlight
  ctx.save();
  ctx.translate(22, 19);
  ctx.rotate(-0.55);
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fill();
  ctx.restore();

  // 4. Optional friendly mascot eyes
  if (showEyes) {
    const drawEye = (x: number, y: number) => {
      ctx.beginPath();
      ctx.ellipse(x, y, 3.6, 5.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#141418";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x - 1.2, y - 1.8, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    };
    drawEye(25, 34);
    drawEye(39, 34);
  }

  const link = getOrCreateFaviconLink();
  link.href = faviconCanvas.toDataURL("image/png");
}

/**
 * Applies a full ColorWorld to CSS custom properties and syncs the browser favicon.
 */
export function applyColorWorld(world: ColorWorld): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  root.style.setProperty("--world-bg", world.stageBg);
  root.style.setProperty("--world-bg-deep", world.stageBgDeep);
  root.style.setProperty("--world-ink", world.inkPrimary);
  root.style.setProperty("--world-ink-soft", world.inkSecondary);
  root.style.setProperty("--world-accent", world.accentCta);
  root.style.setProperty("--world-accent-text", world.accentCtaText);
  root.style.setProperty("--world-glass-bg", world.glassBg);
  root.style.setProperty("--world-glass-border", world.glassBorder);
  root.style.setProperty("--world-shadow", world.shadowTint);

  // Update mobile browser theme-color bar as well
  let metaTheme = document.querySelector<HTMLMetaElement>("meta[name='theme-color']");
  if (!metaTheme) {
    metaTheme = document.createElement("meta");
    metaTheme.name = "theme-color";
    document.head.appendChild(metaTheme);
  }
  metaTheme.content = world.stageBg;

  updateGlossyFavicon(world.faviconCore, world.showEyes ?? true);
}
