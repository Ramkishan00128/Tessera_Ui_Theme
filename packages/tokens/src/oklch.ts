export interface OklchColor {
  l: number;
  c: number;
  h: number;
  alpha?: number;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
  alpha: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
  alpha: number;
}

export type ColorFormat = 'oklch' | 'hex' | 'rgb' | 'hsl';

export function normalizeHue(h: number): number {
  const mod = h % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function formatOklch(color: OklchColor): string {
  const l = Number(Math.min(1, Math.max(0, color.l)).toFixed(4));
  const c = Number(Math.max(0, color.c).toFixed(4));
  const h = Number(normalizeHue(color.h).toFixed(2));
  if (color.alpha !== undefined && color.alpha < 1) {
    return `oklch(${l} ${c} ${h} / ${Number(Math.min(1, Math.max(0, color.alpha)).toFixed(3))})`;
  }
  return `oklch(${l} ${c} ${h})`;
}

export function parseOklch(input: string): OklchColor | null {
  const match = input
    .trim()
    .match(
      /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)(%?)\s+([\d.-]+)(?:deg)?(?:\s*\/\s*([\d.]+)(%?))?\s*\)$/i,
    );
  if (!match) return null;

  const rawL = Number(match[1]);
  const l = match[2] === '%' ? rawL / 100 : rawL;
  const rawC = Number(match[3]);
  const c = match[4] === '%' ? (rawC / 100) * 0.4 : rawC;
  const h = normalizeHue(Number(match[5]));
  const rawAlpha = match[6] !== undefined ? Number(match[6]) : 1;
  const alpha = match[7] === '%' ? rawAlpha / 100 : rawAlpha;
  if ([l, c, h, alpha].some((n) => Number.isNaN(n))) return null;
  return { l, c, h, alpha };
}

function linearizeChannel(channel: number): number {
  const clamped = Math.min(1, Math.max(0, channel));
  return clamped <= 0.04045 ? clamped / 12.92 : ((clamped + 0.055) / 1.055) ** 2.4;
}

function gammaEncode(linear: number): number {
  const clamped = Math.min(1, Math.max(0, linear));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

/**
 * Converts OKLCH to gamut-clamped sRGB [0..1] using Björn Ottosson's OKLab matrices.
 */
export function oklchToRgb(color: OklchColor): RgbColor {
  const hRad = (color.h * Math.PI) / 180;
  const a = color.c * Math.cos(hRad);
  const b = color.c * Math.sin(hRad);

  const l_ = color.l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = color.l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = color.l - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return {
    r: gammaEncode(rLin),
    g: gammaEncode(gLin),
    b: gammaEncode(bLin),
    alpha: color.alpha ?? 1,
  };
}

export function rgbToOklch(rgb: RgbColor): OklchColor {
  const rLin = linearizeChannel(rgb.r);
  const gLin = linearizeChannel(rgb.g);
  const bLin = linearizeChannel(rgb.b);

  const l = 0.4122214708 * rLin + 0.5363325363 * gLin + 0.0514459929 * bLin;
  const m = 0.2119034982 * rLin + 0.6806995451 * gLin + 0.1073969566 * bLin;
  const s = 0.0883024619 * rLin + 0.2817188376 * gLin + 0.6299787005 * bLin;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const c = Math.hypot(a, b);
  const h = c < 1e-5 ? 0 : normalizeHue((Math.atan2(b, a) * 180) / Math.PI);

  return {
    l: Number(Math.min(1, Math.max(0, L)).toFixed(4)),
    c: Number(Math.max(0, c).toFixed(4)),
    h: Number(h.toFixed(2)),
    alpha: rgb.alpha ?? 1,
  };
}

export function hexToRgb(hex: string): RgbColor | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (![3, 4, 6, 8].includes(cleaned.length) || !/^[0-9a-f]+$/i.test(cleaned)) {
    return null;
  }
  const expanded =
    cleaned.length <= 4
      ? cleaned
          .split('')
          .map((ch) => `${ch}${ch}`)
          .join('')
      : cleaned;

  const r = parseInt(expanded.slice(0, 2), 16) / 255;
  const g = parseInt(expanded.slice(2, 4), 16) / 255;
  const b = parseInt(expanded.slice(4, 6), 16) / 255;
  const alpha = expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, alpha };
}

export function rgbToHex(rgb: RgbColor, includeAlpha = false): string {
  const toByte = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, '0');
  const base = `#${toByte(rgb.r)}${toByte(rgb.g)}${toByte(rgb.b)}`;
  if (includeAlpha || rgb.alpha < 0.999) {
    return `${base}${toByte(rgb.alpha)}`;
  }
  return base;
}

export function rgbToHsl(rgb: RgbColor): HslColor {
  const r = Math.min(1, Math.max(0, rgb.r));
  const g = Math.min(1, Math.max(0, rgb.g));
  const b = Math.min(1, Math.max(0, rgb.b));
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Number(normalizeHue(h).toFixed(1)),
    s: Number((s * 100).toFixed(1)),
    l: Number((l * 100).toFixed(1)),
    alpha: rgb.alpha ?? 1,
  };
}

export function hslToRgb(hsl: HslColor): RgbColor {
  const h = normalizeHue(hsl.h) / 360;
  const s = Math.min(100, Math.max(0, hsl.s)) / 100;
  const l = Math.min(100, Math.max(0, hsl.l)) / 100;

  if (s === 0) {
    return { r: l, g: l, b: l, alpha: hsl.alpha ?? 1 };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;

  return {
    r: hue2rgb(p, q, h + 1 / 3),
    g: hue2rgb(p, q, h),
    b: hue2rgb(p, q, h - 1 / 3),
    alpha: hsl.alpha ?? 1,
  };
}

export function parseRgb(input: string): RgbColor | null {
  const match = input
    .trim()
    .match(
      /^rgba?\(\s*([\d.]+)%?(?:\s*,\s*|\s+)([\d.]+)%?(?:\s*,\s*|\s+)([\d.]+)%?(?:\s*(?:,|\/)\s*([\d.]+)(%?))?\s*\)$/i,
    );
  if (!match) return null;
  const parts = input.split(/[(,/\s]+/).slice(1);
  const rRaw = Number(match[1]);
  const gRaw = Number(match[2]);
  const bRaw = Number(match[3]);
  const r = (parts[0] ?? '').includes('%') ? rRaw / 100 : rRaw / 255;
  const g = (parts[1] ?? '').includes('%') ? gRaw / 100 : gRaw / 255;
  const b = (parts[2] ?? '').includes('%') ? bRaw / 100 : bRaw / 255;
  const alphaRaw = match[4] !== undefined ? Number(match[4]) : 1;
  const alpha = match[5] === '%' ? alphaRaw / 100 : alphaRaw;
  if ([r, g, b, alpha].some((n) => Number.isNaN(n))) return null;
  return {
    r: Math.min(1, Math.max(0, r)),
    g: Math.min(1, Math.max(0, g)),
    b: Math.min(1, Math.max(0, b)),
    alpha: Math.min(1, Math.max(0, alpha)),
  };
}

export function parseHsl(input: string): HslColor | null {
  const match = input
    .trim()
    .match(
      /^hsla?\(\s*([\d.-]+)(?:deg)?(?:\s*,\s*|\s+)([\d.]+)%(?:\s*,\s*|\s+)([\d.]+)%(?:\s*(?:,|\/)\s*([\d.]+)(%?))?\s*\)$/i,
    );
  if (!match) return null;
  const h = normalizeHue(Number(match[1]));
  const s = Number(match[2]);
  const l = Number(match[3]);
  const alphaRaw = match[4] !== undefined ? Number(match[4]) : 1;
  const alpha = match[5] === '%' ? alphaRaw / 100 : alphaRaw;
  if ([h, s, l, alpha].some((n) => Number.isNaN(n))) return null;
  return { h, s, l, alpha: Math.min(1, Math.max(0, alpha)) };
}

export function parseAnyColor(input: string): OklchColor | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (trimmed.toLowerCase().startsWith('oklch(')) {
    return parseOklch(trimmed);
  }
  if (trimmed.startsWith('#')) {
    const rgb = hexToRgb(trimmed);
    return rgb ? rgbToOklch(rgb) : null;
  }
  if (trimmed.toLowerCase().startsWith('rgb')) {
    const rgb = parseRgb(trimmed);
    return rgb ? rgbToOklch(rgb) : null;
  }
  if (trimmed.toLowerCase().startsWith('hsl')) {
    const hsl = parseHsl(trimmed);
    return hsl ? rgbToOklch(hslToRgb(hsl)) : null;
  }
  return null;
}

export function formatHex(color: OklchColor): string {
  return rgbToHex(oklchToRgb(color));
}

export function formatRgb(color: OklchColor): string {
  const rgb = oklchToRgb(color);
  const r = Math.round(rgb.r * 255);
  const g = Math.round(rgb.g * 255);
  const b = Math.round(rgb.b * 255);
  if (rgb.alpha < 0.999) {
    return `rgba(${r}, ${g}, ${b}, ${Number(rgb.alpha.toFixed(2))})`;
  }
  return `rgb(${r}, ${g}, ${b})`;
}

export function formatHsl(color: OklchColor): string {
  const hsl = rgbToHsl(oklchToRgb(color));
  if (hsl.alpha < 0.999) {
    return `hsla(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%, ${Number(hsl.alpha.toFixed(2))})`;
  }
  return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
}

export function formatColor(color: OklchColor, format: ColorFormat): string {
  switch (format) {
    case 'hex':
      return formatHex(color);
    case 'rgb':
      return formatRgb(color);
    case 'hsl':
      return formatHsl(color);
    case 'oklch':
    default:
      return formatOklch(color);
  }
}

export type TonalStop = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

const TONAL_LIGHTNESS_MAP: Record<TonalStop, { l: number; cFactor: number }> = {
  50: { l: 0.975, cFactor: 0.18 },
  100: { l: 0.935, cFactor: 0.32 },
  200: { l: 0.865, cFactor: 0.5 },
  300: { l: 0.77, cFactor: 0.7 },
  400: { l: 0.66, cFactor: 0.88 },
  500: { l: 0.56, cFactor: 1 },
  600: { l: 0.48, cFactor: 1 },
  700: { l: 0.4, cFactor: 0.92 },
  800: { l: 0.32, cFactor: 0.78 },
  900: { l: 0.24, cFactor: 0.62 },
  950: { l: 0.16, cFactor: 0.45 },
};

export function generateTonalScale(base: OklchColor): Record<TonalStop, string> {
  const entries = (Object.keys(TONAL_LIGHTNESS_MAP) as unknown as TonalStop[]).map((stop) => {
    const spec = TONAL_LIGHTNESS_MAP[stop];
    return [
      stop,
      formatOklch({
        l: spec.l,
        c: Number((base.c * spec.cFactor).toFixed(4)),
        h: base.h,
      }),
    ] as const;
  });
  return Object.fromEntries(entries) as Record<TonalStop, string>;
}

export interface ColorHarmonies {
  base: string;
  complementary: string;
  analogous: [string, string];
  triadic: [string, string];
  splitComplementary: [string, string];
  tetradic: [string, string, string];
}

export function generateColorHarmonies(base: OklchColor): ColorHarmonies {
  const shift = (deg: number) =>
    formatOklch({
      l: base.l,
      c: base.c,
      h: normalizeHue(base.h + deg),
    });

  return {
    base: formatOklch(base),
    complementary: shift(180),
    analogous: [shift(-30), shift(30)],
    triadic: [shift(120), shift(240)],
    splitComplementary: [shift(150), shift(210)],
    tetradic: [shift(90), shift(180), shift(270)],
  };
}

export function relativeLuminance(rgb: RgbColor): number {
  const r = linearizeChannel(rgb.r);
  const g = linearizeChannel(rgb.g);
  const b = linearizeChannel(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function compositeOver(fg: RgbColor, bg: RgbColor): RgbColor {
  const a = fg.alpha ?? 1;
  if (a >= 0.999) return fg;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    alpha: 1,
  };
}

export function contrastRatio(fg: OklchColor, bg: OklchColor): number {
  const bgRgb = oklchToRgb(bg);
  const fgRgb = compositeOver(oklchToRgb(fg), bgRgb);
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsWcagAA(fg: OklchColor, bg: OklchColor, largeText = false): boolean {
  return contrastRatio(fg, bg) >= (largeText ? 3.0 : 4.5);
}

export interface AccessibleColorSuggestion {
  color: OklchColor;
  formatted: string;
  ratio: number;
  passes: boolean;
}

/**
 * Finds the closest lightness along the same hue/chroma that meets the minimum WCAG contrast ratio.
 */
export function suggestAccessibleColor(
  fg: OklchColor,
  bg: OklchColor,
  minimum = 4.5,
): AccessibleColorSuggestion {
  const currentRatio = contrastRatio(fg, bg);
  if (currentRatio >= minimum) {
    return {
      color: fg,
      formatted: formatOklch(fg),
      ratio: Number(currentRatio.toFixed(2)),
      passes: true,
    };
  }

  const candidates: OklchColor[] = [];

  // Search darker direction [0 .. bg.l]
  const darkCandidate = { ...fg, l: 0 };
  if (contrastRatio(darkCandidate, bg) >= minimum) {
    let lo = 0;
    let hi = Math.min(fg.l, bg.l);
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (contrastRatio({ ...fg, l: mid }, bg) >= minimum) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    candidates.push({ ...fg, l: Number(lo.toFixed(4)) });
  }

  // Search lighter direction [bg.l .. 1]
  const lightCandidate = { ...fg, l: 1 };
  if (contrastRatio(lightCandidate, bg) >= minimum) {
    let lo = Math.max(fg.l, bg.l);
    let hi = 1;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (contrastRatio({ ...fg, l: mid }, bg) >= minimum) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    candidates.push({ ...fg, l: Number(hi.toFixed(4)) });
  }

  if (candidates.length === 0) {
    const blackRatio = contrastRatio({ l: 0, c: 0, h: 0 }, bg);
    const whiteRatio = contrastRatio({ l: 1, c: 0, h: 0 }, bg);
    const chosen = blackRatio >= whiteRatio ? { l: 0, c: 0, h: 0 } : { l: 1, c: 0, h: 0 };
    const ratio = Number(Math.max(blackRatio, whiteRatio).toFixed(2));
    return {
      color: chosen,
      formatted: formatOklch(chosen),
      ratio,
      passes: ratio >= minimum,
    };
  }

  candidates.sort((a, b) => Math.abs(a.l - fg.l) - Math.abs(b.l - fg.l));
  const best = candidates[0]!;
  const bestRatio = Number(contrastRatio(best, bg).toFixed(2));
  return {
    color: best,
    formatted: formatOklch(best),
    ratio: bestRatio,
    passes: bestRatio >= minimum,
  };
}
