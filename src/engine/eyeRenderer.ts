import { EyeConfig, EyeShape } from '../types/eyemotion';

/**
 * Generates an SVG path centered at (0, 0) for a given width (w), height (h),
 * and eye shape. Using a centered coordinate system makes rotation, scaling,
 * and clipping clean and resolution-independent.
 */
export function buildEyeOutlinePath(
  shape: EyeShape,
  w: number,
  h: number,
  config: EyeConfig,
  isRightEye: boolean
): string {
  const rx = w / 2;
  const ry = h / 2;

  switch (shape) {
    case 'round': {
      const r = Math.min(rx, ry);
      return roundedRectPath(-r, -r, r * 2, r * 2, r);
    }

    case 'oval': {
      return ellipsePath(rx, ry);
    }

    case 'square': {
      const radius = Math.min(rx, ry) * 0.34;
      return roundedRectPath(-rx, -ry, w, h, radius);
    }

    case 'robot': {
      // Sleek beveled cyber visor lens
      const cut = Math.min(rx, ry) * 0.32;
      const r = Math.min(rx, ry) * 0.22;
      return [
        `M ${-rx + cut} ${-ry}`,
        `L ${rx - r} ${-ry}`,
        `Q ${rx} ${-ry} ${rx} ${-ry + r}`,
        `L ${rx} ${ry - cut}`,
        `L ${rx - cut} ${ry}`,
        `L ${-rx + r} ${ry}`,
        `Q ${-rx} ${ry} ${-rx} ${ry - r}`,
        `L ${-rx} ${-ry + cut}`,
        `Z`,
      ].join(' ');
    }

    case 'anime': {
      // Slightly wider upper arch, soft tapered lower curve
      return [
        `M ${-rx} ${-ry * 0.05}`,
        `C ${-rx} ${-ry * 0.92}, ${-rx * 0.45} ${-ry * 1.05}, 0 ${-ry * 1.02}`,
        `C ${rx * 0.48} ${-ry * 1.05}, ${rx} ${-ry * 0.88}, ${rx} ${-ry * 0.02}`,
        `C ${rx} ${ry * 0.78}, ${rx * 0.45} ${ry}, 0 ${ry}`,
        `C ${-rx * 0.45} ${ry}, ${-rx} ${ry * 0.78}, ${-rx} ${-ry * 0.05}`,
        `Z`,
      ].join(' ');
    }

    case 'cartoon': {
      // Classic expressive bean-like cartoon eye
      return [
        `M ${-rx} ${0}`,
        `C ${-rx} ${-ry * 1.06}, ${rx} ${-ry * 1.06}, ${rx} ${0}`,
        `C ${rx} ${ry * 0.92}, ${rx * 0.55} ${ry}, 0 ${ry * 0.96}`,
        `C ${-rx * 0.55} ${ry}, ${-rx} ${ry * 0.92}, ${-rx} ${0}`,
        `Z`,
      ].join(' ');
    }

    case 'sleepy': {
      // Flattened upper lid, soft rounded bottom
      return [
        `M ${-rx} ${-ry * 0.22}`,
        `Q 0 ${-ry * 0.48} ${rx} ${-ry * 0.22}`,
        `C ${rx * 1.02} ${ry * 0.78}, ${rx * 0.45} ${ry}, 0 ${ry}`,
        `C ${-rx * 0.45} ${ry}, ${-rx * 1.02} ${ry * 0.78}, ${-rx} ${-ry * 0.22}`,
        `Z`,
      ].join(' ');
    }

    case 'angry': {
      // Slanted inward upper edge
      const slant = isRightEye ? -1 : 1;
      const innerY = -ry * 0.25;
      const outerY = -ry * 0.78;
      const leftY = slant > 0 ? outerY : innerY;
      const rightY = slant > 0 ? innerY : outerY;
      return [
        `M ${-rx} ${leftY}`,
        `L ${rx} ${rightY}`,
        `C ${rx * 1.02} ${ry * 0.75}, ${rx * 0.45} ${ry}, 0 ${ry}`,
        `C ${-rx * 0.45} ${ry}, ${-rx * 1.02} ${ry * 0.75}, ${-rx} ${leftY}`,
        `Z`,
      ].join(' ');
    }

    case 'cute': {
      // Plump squircle-oval kawaii eye
      return [
        `M ${-rx} ${0}`,
        `C ${-rx} ${-ry * 0.98}, ${-rx * 0.6} ${-ry}, 0 ${-ry}`,
        `C ${rx * 0.6} ${-ry}, ${rx} ${-ry * 0.98}, ${rx} ${0}`,
        `C ${rx} ${ry * 0.94}, ${rx * 0.6} ${ry}, 0 ${ry}`,
        `C ${-rx * 0.6} ${ry}, ${-rx} ${ry * 0.94}, ${-rx} ${0}`,
        `Z`,
      ].join(' ');
    }

    case 'custom': {
      const cornerPct = Math.max(0, Math.min(50, config.customCornerRadius)) / 50;
      const r = Math.min(rx, ry) * cornerPct;
      const topPull = config.customTopCurve * ry * 0.45;
      const botPull = config.customBottomCurve * ry * 0.45;

      return [
        `M ${-rx + r} ${-ry}`,
        `Q 0 ${-ry - topPull} ${rx - r} ${-ry}`,
        `Q ${rx} ${-ry} ${rx} ${-ry + r}`,
        `L ${rx} ${ry - r}`,
        `Q ${rx} ${ry} ${rx - r} ${ry}`,
        `Q 0 ${ry + botPull} ${-rx + r} ${ry}`,
        `Q ${-rx} ${ry} ${-rx} ${ry - r}`,
        `L ${-rx} ${-ry + r}`,
        `Q ${-rx} ${-ry} ${-rx + r} ${-ry}`,
        `Z`,
      ].join(' ');
    }
  }
}

function ellipsePath(rx: number, ry: number): string {
  return [
    `M ${-rx} 0`,
    `A ${rx} ${ry} 0 1 0 ${rx} 0`,
    `A ${rx} ${ry} 0 1 0 ${-rx} 0`,
    `Z`,
  ].join(' ');
}

function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const cr = Math.min(r, w / 2, h / 2);
  return [
    `M ${x + cr} ${y}`,
    `L ${x + w - cr} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + cr}`,
    `L ${x + w} ${y + h - cr}`,
    `Q ${x + w} ${y + h} ${x + w - cr} ${y + h}`,
    `L ${x + cr} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - cr}`,
    `L ${x} ${y + cr}`,
    `Q ${x} ${y} ${x + cr} ${y}`,
    `Z`,
  ].join(' ');
}
