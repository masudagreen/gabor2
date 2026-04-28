/**
 * Renders a Gabor patch onto a canvas element.
 *
 * The pixel function follows the standard formulation used in vision research:
 *
 *   I(x, y) = 0.5 + 0.5 * contrast * exp(-(dx^2 + dy^2) / (2 * sigma^2))
 *                                    * cos(2π * f * (dx * cosθ + dy * sinθ))
 *
 * The mid-grey baseline (0.5) ensures the patch's mean luminance matches the
 * surrounding `--bg-gabor-field` so that no rectangular boundary is visible to
 * the viewer — a hard constraint from docs/design/system.md §1.2.
 *
 * Parameters (Sprint 1 defaults — Sprint 2 will make these adaptive per
 * spec.md §機能2):
 *   - cycles : how many full bright/dark cycles span the canvas width
 *   - sigma  : Gaussian envelope σ as a fraction of min(width, height)
 *   - contrast: peak contrast (0 → flat grey, 1 → black/white extremes)
 */

export type GaborOptions = {
  /** Orientation in degrees. 0° = horizontal stripes drifting along x. */
  angleDeg: number;
  /** Cycles per canvas width. Default 4 gives a comfortable mid-frequency look. */
  cycles?: number;
  /** Gaussian envelope σ as a fraction of min(w, h). */
  sigma?: number;
  /** Peak contrast in [0, 1]. */
  contrast?: number;
};

const DEFAULTS = {
  cycles: 4,
  sigma: 0.22,
  contrast: 0.75,
} as const;

/**
 * Draws a Gabor patch on the supplied canvas. Resizes the canvas backing
 * store to match its CSS box × devicePixelRatio so the result stays sharp
 * on high-DPI displays.
 *
 * Returns true on success. If the 2D context is unavailable (highly unusual
 * but possible in headless / hardened environments) returns false; the
 * caller can then surface a graceful fallback per screens.md §8.
 */
export function drawGabor(canvas: HTMLCanvasElement, options: GaborOptions): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const { angleDeg, cycles = DEFAULTS.cycles, sigma: sigmaFrac = DEFAULTS.sigma, contrast = DEFAULTS.contrast } =
    options;

  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth || canvas.width;
  const cssH = canvas.clientHeight || canvas.height;
  const w = Math.max(1, Math.round(cssW * dpr));
  const h = Math.max(1, Math.round(cssH * dpr));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;

  const img = ctx.createImageData(w, h);
  const data = img.data;

  const cx = w / 2;
  const cy = h / 2;
  const sigma = Math.min(w, h) * sigmaFrac;
  // Convert "cycles per canvas width" → radians per pixel.
  const frequency = (cycles * 2 * Math.PI) / w;
  const theta = (angleDeg * Math.PI) / 180;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const twoSigma2 = 2 * sigma * sigma;

  for (let y = 0; y < h; y++) {
    const dy = y - cy;
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const xt = dx * cosT + dy * sinT;
      const env = Math.exp(-(dx * dx + dy * dy) / twoSigma2);
      const grating = Math.cos(frequency * xt);
      // 0.5 baseline = mid grey (#808080) to match --bg-gabor-field exactly.
      const v = 0.5 + 0.5 * contrast * env * grating;
      const c = Math.max(0, Math.min(255, Math.round(v * 255)));
      const idx = (y * w + x) * 4;
      data[idx] = c;
      data[idx + 1] = c;
      data[idx + 2] = c;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return true;
}

/** Sprint 1 default orientation set (Polat-style). */
export const DEFAULT_ANGLES = [0, 45, 90, 135] as const;
export type DefaultAngle = (typeof DEFAULT_ANGLES)[number];
