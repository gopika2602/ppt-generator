import type { Theme } from '../types';
import { getTheme } from './themes';

export type ContrastSuggestion = { textColor: string; panelColor: string; panelOpacity: number; glow: number; contrastRatio: number };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const luminance = (r: number, g: number, b: number) => {
  const linear = (value: number) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

export function contrastRatio(a: number, b: number) {
  const [light, dark] = a >= b ? [a, b] : [b, a];
  return (light + 0.05) / (dark + 0.05);
}

function cssThemeLuminances(theme: Theme): number[] {
  const colors = theme.background.match(/#[0-9a-f]{6}/gi) || [];
  return colors.map(color => luminance(parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)));
}

async function sampleThemeLuminances(theme: Theme, imageSource?: string): Promise<number[]> {
  const source = imageSource || theme.image;
  if (!source || typeof Image === 'undefined' || typeof document === 'undefined') return cssThemeLuminances(theme);
  try {
    const image = new Image();
    image.src = source;
    if (image.decode) await image.decode();
    else await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Background image failed to load')); });
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 54;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return cssThemeLuminances(theme);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    // Analyze the central lyric area, not the whole scenic image.
    const pixels = context.getImageData(10, 10, 76, 34).data;
    const values: number[] = [];
    for (let i = 0; i < pixels.length; i += 4) values.push(luminance(pixels[i], pixels[i + 1], pixels[i + 2]));
    return values.length ? values : cssThemeLuminances(theme);
  } catch {
    return cssThemeLuminances(theme);
  }
}

/** Offline contrast recommendation. It samples the rendered background when available. */
export async function suggestContrast(themeId: string, imageSource?: string): Promise<ContrastSuggestion> {
  const theme = getTheme(themeId);
  const values = await sampleThemeLuminances(theme, imageSource);
  const darkest = values.length ? Math.min(...values) : 0.3;
  const brightest = values.length ? Math.max(...values) : 0.7;
  const targetLuminance = 0.15;
  const darkPanelAlpha = clamp(1 - targetLuminance / Math.max(brightest, 0.001), 0, 0.84);
  const lightPanelAlpha = clamp((targetLuminance - darkest) / Math.max(1 - darkest, 0.001), 0, 0.84);
  const useDarkPanel = darkPanelAlpha <= lightPanelAlpha;
  const alpha = Math.max(0.2, useDarkPanel ? darkPanelAlpha : lightPanelAlpha);
  const effectiveLuminance = useDarkPanel ? brightest * (1 - alpha) : darkest * (1 - alpha) + alpha;
  return {
    textColor: useDarkPanel ? '#FFF8E8' : '#171923',
    panelColor: useDarkPanel ? '#0E111A' : '#FFF8E8',
    panelOpacity: Math.round(alpha * 100),
    glow: 18,
    contrastRatio: useDarkPanel ? contrastRatio(1, effectiveLuminance) : contrastRatio(0, effectiveLuminance),
  };
}

export function colorWithOpacity(color: string, opacity: number) {
  const match = /^#?([0-9a-f]{6})$/i.exec(color);
  if (!match) return `rgba(14,17,26,${opacity})`;
  const value = match[1];
  return `rgba(${parseInt(value.slice(0, 2), 16)},${parseInt(value.slice(2, 4), 16)},${parseInt(value.slice(4, 6), 16)},${opacity})`;
}

/** Wait for every selected theme image (and optional uploaded image) before presenting. */
export async function preloadPresentationBackgrounds(themeIds: string[], uploadedDataUrl?: string) {
  const sources = uploadedDataUrl
    ? [uploadedDataUrl]
    : [...new Set(themeIds.map(id => getTheme(id).image).filter((src): src is string => Boolean(src)))];
  await Promise.all(sources.map(src => new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => reject(new Error(`Could not load presentation background: ${src}`));
    image.src = src;
    if (image.complete && image.naturalWidth > 0) resolve();
  })));
}

/** Scale text to fit the stanza's measured line widths and vertical line count. */
export function fitTextScale(text: string, fontFamily: string, baseSize: number, widthPx = 1000, heightPx = 540, bold = true) {
  const lines = text.split('\n');
  let scale = 1;
  if (typeof document !== 'undefined') {
    const context = document.createElement('canvas').getContext('2d');
    if (context) {
      context.font = `${bold ? 700 : 400} ${baseSize}px "${fontFamily}", "Noto Sans Tamil", sans-serif`;
      const widest = Math.max(0, ...lines.map(line => context.measureText(line).width));
      if (widest > 0) scale = Math.min(scale, widthPx * 0.94 / widest);
    }
  } else {
    const width = Math.max(0, ...lines.map(line => Array.from(line).reduce((sum, char) => sum + (/\p{Script=Tamil}/u.test(char) ? 0.72 : 0.56), 0) * baseSize));
    if (width > 0) scale = Math.min(scale, widthPx * 0.94 / width);
  }
  scale = Math.min(scale, heightPx / Math.max(1, lines.length * baseSize * 1.45));
  return clamp(scale, 0.34, 1);
}

