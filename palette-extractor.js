/**
 * palette-extractor.js
 * Chameleon Media Engine: Perceptual Palette Extraction (OKLCH),
 * K-Means++ Clustering, 4 Mood Harmonies, Ambient Video Sync, & WCAG Guardrail.
 */

const SAMPLE_SIZE = 64;

/* ==========================================================================
   1. COLOR SPACE CONVERSIONS (sRGB <-> Linear RGB <-> OKLab <-> OKLCH <-> Hex)
   ========================================================================== */

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function rgbToHex(r, g, b) {
  const toHex = (c) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function rgbaString(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v) {
  const clamped = clamp(v, 0, 1);
  const s = clamped <= 0.0031308
    ? 12.92 * clamped
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(clamp(s * 255, 0, 255));
}

export function rgbToOklch(r, g, b) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;

  const C = Math.sqrt(A * A + B * B);
  let H = Math.atan2(B, A) * (180 / Math.PI);
  if (H < 0) H += 360;

  return { L, C, H };
}

export function oklchToRgb(L, C, H) {
  const hRad = (H * Math.PI) / 180;
  const A = C * Math.cos(hRad);
  const B = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.2914855480 * B;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const lr = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  return {
    r: linearToSrgb(lr),
    g: linearToSrgb(lg),
    b: linearToSrgb(lb)
  };
}

export function oklchToHex(L, C, H) {
  let c = Math.max(0, C);
  const l = clamp(L, 0, 1);
  const h = ((H % 360) + 360) % 360;

  for (let i = 0; i < 8; i++) {
    const hRad = (h * Math.PI) / 180;
    const A = c * Math.cos(hRad);
    const B = c * Math.sin(hRad);

    const l_ = l + 0.3963377774 * A + 0.2158037573 * B;
    const m_ = l - 0.1055613458 * A - 0.0638541728 * B;
    const s_ = l - 0.0894841775 * A - 1.2914855480 * B;

    const lr = +4.0767416621 * (l_ ** 3) - 3.3077115913 * (m_ ** 3) + 0.2309699292 * (s_ ** 3);
    const lg = -1.2684380046 * (l_ ** 3) + 2.6097574011 * (m_ ** 3) - 0.3413193965 * (s_ ** 3);
    const lb = -0.0041960863 * (l_ ** 3) - 0.7034186147 * (m_ ** 3) + 1.7076147010 * (s_ ** 3);

    const inGamut = lr >= -0.002 && lr <= 1.002 && lg >= -0.002 && lg <= 1.002 && lb >= -0.002 && lb <= 1.002;
    if (inGamut) {
      return rgbToHex(linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb));
    }
    c *= 0.84;
  }

  const fallback = oklchToRgb(l, c, h);
  return rgbToHex(fallback.r, fallback.g, fallback.b);
}

/* ==========================================================================
   2. WCAG 2.1 CONTRAST GUARDRAIL (>= 4.5:1)
   ========================================================================== */

export function getRelativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function getContrastRatio(hex1, hex2) {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function ensureWcagContrast(fgHex, bgHex, minRatio = 4.5) {
  if (getContrastRatio(fgHex, bgHex) >= minRatio) return fgHex;

  const { r, g, b } = hexToRgb(fgHex);
  const { L, C, H } = rgbToOklch(r, g, b);
  const bgLum = getRelativeLuminance(bgHex);
  const shouldLighten = bgLum < 0.35;

  let low = shouldLighten ? L : 0.02;
  let high = shouldLighten ? 0.99 : L;
  let bestHex = shouldLighten ? '#f8fafc' : '#0f172a';

  for (let i = 0; i < 12; i++) {
    const mid = (low + high) / 2;
    const candidate = oklchToHex(mid, C * 0.85, H);
    const ratio = getContrastRatio(candidate, bgHex);

    if (ratio >= minRatio) {
      bestHex = candidate;
      if (shouldLighten) {
        high = mid;
      } else {
        low = mid;
      }
    } else {
      if (shouldLighten) {
        low = mid;
      } else {
        high = mid;
      }
    }
  }

  return bestHex;
}

/* ==========================================================================
   3. PIXEL SAMPLING & K-MEANS++ CLUSTERING
   ========================================================================== */

let sharedCanvas = null;
let sharedCtx = null;

function getOffscreenContext() {
  if (!sharedCanvas) {
    sharedCanvas = document.createElement('canvas');
    sharedCanvas.width = SAMPLE_SIZE;
    sharedCanvas.height = SAMPLE_SIZE;
    sharedCtx = sharedCanvas.getContext('2d', { willReadFrequently: true });
  }
  return sharedCtx;
}

function samplePixelsFromMedia(mediaEl) {
  const ctx = getOffscreenContext();
  ctx.clearRect(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  ctx.drawImage(mediaEl, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

  const { data } = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  const chromaticPixels = [];
  const allPixels = [];
  let totalLuminance = 0;
  let validCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 128) continue;

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    totalLuminance += lum;
    validCount++;

    const px = [r, g, b];
    allPixels.push(px);

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;

    if (lum > 0.08 && lum < 0.92 && saturation > 0.16) {
      chromaticPixels.push(px);
    }
  }

  return {
    pixels: chromaticPixels.length >= 24 ? chromaticPixels : allPixels,
    avgLuminance: validCount > 0 ? totalLuminance / validCount : 0.25
  };
}

function colorDistSq(a, b) {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

function kMeansCluster(pixels, k = 5, maxIterations = 10) {
  if (!pixels.length) {
    return [{ rgb: [56, 189, 248], count: 1 }];
  }

  const effectiveK = Math.min(k, pixels.length);
  const centroids = [];
  centroids.push([...pixels[Math.floor(pixels.length * 0.5)]]);

  while (centroids.length < effectiveK) {
    let farthestPx = pixels[0];
    let maxMinDist = -1;
    const step = Math.max(1, Math.floor(pixels.length / 256));

    for (let i = 0; i < pixels.length; i += step) {
      const p = pixels[i];
      let minDist = Infinity;
      for (const c of centroids) {
        const d = colorDistSq(p, c);
        if (d < minDist) minDist = d;
      }
      if (minDist > maxMinDist) {
        maxMinDist = minDist;
        farthestPx = p;
      }
    }
    centroids.push([...farthestPx]);
  }

  const assignments = new Int32Array(pixels.length);

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;
    const sums = Array.from({ length: effectiveK }, () => [0, 0, 0, 0]);

    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let j = 0; j < effectiveK; j++) {
        const d = colorDistSq(p, centroids[j]);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = j;
        }
      }
      if (assignments[i] !== bestIdx) {
        assignments[i] = bestIdx;
        changed = true;
      }
      sums[bestIdx][0] += p[0];
      sums[bestIdx][1] += p[1];
      sums[bestIdx][2] += p[2];
      sums[bestIdx][3] += 1;
    }

    for (let j = 0; j < effectiveK; j++) {
      if (sums[j][3] > 0) {
        centroids[j][0] = sums[j][0] / sums[j][3];
        centroids[j][1] = sums[j][1] / sums[j][3];
        centroids[j][2] = sums[j][2] / sums[j][3];
      }
    }

    if (!changed) break;
  }

  const counts = new Int32Array(effectiveK);
  for (let i = 0; i < assignments.length; i++) {
    counts[assignments[i]]++;
  }

  return centroids
    .map((rgb, idx) => {
      const oklch = rgbToOklch(rgb[0], rgb[1], rgb[2]);
      const score = (counts[idx] / pixels.length) * 0.55 + clamp(oklch.C / 0.25, 0, 1) * 0.45;
      return {
        rgb: rgb.map(Math.round),
        hex: rgbToHex(rgb[0], rgb[1], rgb[2]),
        oklch,
        count: counts[idx],
        score
      };
    })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.score - a.score);
}

/* ==========================================================================
   4. 4 MOOD HARMONIES GENERATOR (OKLCH SEMANTIC TOKEN SYNTHESIS)
   ========================================================================== */

export function generateMoodPalette(primarySeed, secondarySeed, mood = 'vibrant-neon', mediaLuminance = 0.35) {
  const h1 = primarySeed.H;
  const h2 = secondarySeed && Math.abs(secondarySeed.H - h1) > 22
    ? secondarySeed.H
    : (h1 + 48) % 360;

  let surfaceBase, sidebarHex, modalHex, aiBubbleHex, composerHex, codeBlockHex;
  let primaryAccent, secondaryAccent, scrimBaseHex, scrimAlpha;
  let isLight = false;

  switch (mood) {
    case 'deep-oled': {
      primaryAccent = oklchToHex(0.74, clamp(primarySeed.C * 1.15, 0.13, 0.22), h1);
      secondaryAccent = oklchToHex(0.68, clamp(secondarySeed.C * 1.05, 0.11, 0.20), h2);
      surfaceBase = oklchToHex(0.10, 0.015, h1);
      sidebarHex = oklchToHex(0.12, 0.018, h1);
      modalHex = oklchToHex(0.14, 0.02, h1);
      aiBubbleHex = oklchToHex(0.14, 0.016, h1);
      composerHex = oklchToHex(0.13, 0.018, h1);
      codeBlockHex = '#05070b';
      scrimBaseHex = '#020408';
      scrimAlpha = clamp(0.62 + mediaLuminance * 0.28, 0.58, 0.88);
      break;
    }

    case 'soft-pastel': {
      primaryAccent = oklchToHex(0.80, clamp(primarySeed.C * 0.85, 0.09, 0.14), h1);
      secondaryAccent = oklchToHex(0.78, clamp(secondarySeed.C * 0.85, 0.08, 0.14), h2);
      surfaceBase = oklchToHex(0.22, 0.028, h1);
      sidebarHex = oklchToHex(0.25, 0.032, h1);
      modalHex = oklchToHex(0.27, 0.030, h1);
      aiBubbleHex = oklchToHex(0.26, 0.026, h1);
      composerHex = oklchToHex(0.24, 0.028, h1);
      codeBlockHex = oklchToHex(0.18, 0.022, h1);
      scrimBaseHex = oklchToHex(0.16, 0.025, h1);
      scrimAlpha = clamp(0.48 + mediaLuminance * 0.26, 0.45, 0.78);
      break;
    }

    case 'daylight-frost': {
      isLight = true;
      primaryAccent = oklchToHex(0.52, clamp(primarySeed.C * 1.2, 0.14, 0.22), h1);
      secondaryAccent = oklchToHex(0.56, clamp(secondarySeed.C * 1.1, 0.12, 0.20), h2);
      surfaceBase = oklchToHex(0.96, 0.012, h1);
      sidebarHex = oklchToHex(0.94, 0.015, h1);
      modalHex = oklchToHex(0.97, 0.010, h1);
      aiBubbleHex = oklchToHex(0.98, 0.008, h1);
      composerHex = oklchToHex(0.99, 0.006, h1);
      codeBlockHex = oklchToHex(0.92, 0.014, h1);
      scrimBaseHex = oklchToHex(0.96, 0.01, h1);
      scrimAlpha = clamp(0.76 - mediaLuminance * 0.18, 0.56, 0.84);
      break;
    }

    case 'vibrant-neon':
    default: {
      primaryAccent = oklchToHex(0.76, clamp(primarySeed.C * 1.35, 0.17, 0.27), h1);
      secondaryAccent = oklchToHex(0.70, clamp(secondarySeed.C * 1.25, 0.15, 0.25), h2);
      surfaceBase = oklchToHex(0.16, 0.032, h1);
      sidebarHex = oklchToHex(0.18, 0.035, h1);
      modalHex = oklchToHex(0.20, 0.036, h1);
      aiBubbleHex = oklchToHex(0.21, 0.030, h1);
      composerHex = oklchToHex(0.19, 0.034, h1);
      codeBlockHex = oklchToHex(0.13, 0.025, h1);
      scrimBaseHex = oklchToHex(0.10, 0.028, h1);
      scrimAlpha = clamp(0.52 + mediaLuminance * 0.30, 0.48, 0.84);
      break;
    }
  }

  const rawTextPrimary = isLight ? oklchToHex(0.18, 0.02, h1) : oklchToHex(0.96, 0.01, h1);
  const rawTextSecondary = isLight ? oklchToHex(0.32, 0.02, h1) : oklchToHex(0.84, 0.018, h1);
  const rawTextMuted = isLight ? oklchToHex(0.45, 0.02, h1) : oklchToHex(0.68, 0.02, h1);

  const textPrimary = ensureWcagContrast(rawTextPrimary, aiBubbleHex, 7.0);
  const textSecondary = ensureWcagContrast(rawTextSecondary, aiBubbleHex, 4.8);
  const textMuted = ensureWcagContrast(rawTextMuted, aiBubbleHex, 4.5);
  const safePrimaryAccent = ensureWcagContrast(primaryAccent, surfaceBase, 4.5);

  return {
    primaryAccent: safePrimaryAccent,
    secondaryAccent,
    accentGlow: rgbaString(safePrimaryAccent, isLight ? 0.32 : 0.48),
    surfaceBase,
    sidebarBg: rgbaString(sidebarHex, isLight ? 0.86 : 0.88),
    modalBg: rgbaString(modalHex, isLight ? 0.94 : 0.95),
    scrimOverlay: rgbaString(scrimBaseHex, scrimAlpha),
    userBubbleBg: rgbaString(safePrimaryAccent, isLight ? 0.16 : 0.22),
    aiBubbleBg: rgbaString(aiBubbleHex, isLight ? 0.86 : 0.78),
    composerBg: rgbaString(composerHex, isLight ? 0.90 : 0.84),
    codeBlockBg: rgbaString(codeBlockHex, isLight ? 0.94 : 0.92),
    borderSubtle: isLight ? rgbaString(textPrimary, 0.14) : 'rgba(226, 232, 240, 0.15)',
    borderStrong: rgbaString(safePrimaryAccent, isLight ? 0.45 : 0.55),
    textPrimary,
    textSecondary,
    textMuted,
    _meta: {
      isLight,
      recommendedScrimOpacity: Number(scrimAlpha.toFixed(2)),
      contrastPrimary: Number(getContrastRatio(textPrimary, aiBubbleHex).toFixed(2))
    }
  };
}

/* ==========================================================================
   5. PUBLIC EXTRACTION API
   ========================================================================== */

export function extractPaletteFromMedia(mediaEl) {
  const { pixels, avgLuminance } = samplePixelsFromMedia(mediaEl);
  const clusters = kMeansCluster(pixels, 5, 10);

  const primary = clusters[0]?.oklch || { L: 0.72, C: 0.16, H: 215 };
  const secondaryCluster = clusters.find((c) => {
    const hueDiff = Math.abs(c.oklch.H - primary.H);
    const circularDiff = Math.min(hueDiff, 360 - hueDiff);
    return circularDiff >= 32;
  }) || clusters[1] || clusters[0];

  const secondary = secondaryCluster?.oklch || { L: 0.68, C: 0.16, H: (primary.H + 55) % 360 };

  const harmonies = {
    'vibrant-neon': generateMoodPalette(primary, secondary, 'vibrant-neon', avgLuminance),
    'deep-oled': generateMoodPalette(primary, secondary, 'deep-oled', avgLuminance),
    'soft-pastel': generateMoodPalette(primary, secondary, 'soft-pastel', avgLuminance),
    'daylight-frost': generateMoodPalette(primary, secondary, 'daylight-frost', avgLuminance)
  };

  return {
    dominantSwatches: clusters.map((c) => c.hex),
    avgLuminance,
    primarySeed: primary,
    secondarySeed: secondary,
    harmonies,
    recommendedMood: avgLuminance > 0.72 ? 'daylight-frost' : 'vibrant-neon'
  };
}

export async function extractPaletteFromVideoFile(videoUrl, frameCount = 3) {
  return new Promise((resolve, reject) => {
    const probe = document.createElement('video');
    probe.muted = true;
    probe.playsInline = true;
    probe.crossOrigin = 'anonymous';
    probe.preload = 'auto';
    probe.src = videoUrl;

    const cleanup = () => {
      probe.pause();
      probe.removeAttribute('src');
      probe.load();
    };

    probe.onerror = () => {
      cleanup();
      reject(new Error('Failed to load video metadata for color extraction.'));
    };

    probe.onloadedmetadata = async () => {
      try {
        const duration = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : 1;
        const timestamps = [];
        for (let i = 0; i < frameCount; i++) {
          timestamps.push(duration * ((i + 0.5) / frameCount));
        }

        const mergedPixels = [];
        let lumSum = 0;

        for (const t of timestamps) {
          await new Promise((res) => {
            const onSeeked = () => {
              probe.removeEventListener('seeked', onSeeked);
              res();
            };
            probe.addEventListener('seeked', onSeeked, { once: true });
            probe.currentTime = Math.min(t, Math.max(0, duration - 0.1));
          });

          const sample = samplePixelsFromMedia(probe);
          lumSum += sample.avgLuminance;
          for (let i = 0; i < sample.pixels.length; i += 2) {
            mergedPixels.push(sample.pixels[i]);
          }
        }

        const avgLuminance = lumSum / timestamps.length;
        const clusters = kMeansCluster(mergedPixels, 5, 10);
        const primary = clusters[0]?.oklch || { L: 0.72, C: 0.16, H: 215 };
        const secondaryCluster = clusters.find((c) => {
          const diff = Math.abs(c.oklch.H - primary.H);
          return Math.min(diff, 360 - diff) >= 32;
        }) || clusters[1] || clusters[0];
        const secondary = secondaryCluster?.oklch || { L: 0.68, C: 0.16, H: (primary.H + 55) % 360 };

        const harmonies = {
          'vibrant-neon': generateMoodPalette(primary, secondary, 'vibrant-neon', avgLuminance),
          'deep-oled': generateMoodPalette(primary, secondary, 'deep-oled', avgLuminance),
          'soft-pastel': generateMoodPalette(primary, secondary, 'soft-pastel', avgLuminance),
          'daylight-frost': generateMoodPalette(primary, secondary, 'daylight-frost', avgLuminance)
        };

        cleanup();
        resolve({
          dominantSwatches: clusters.map((c) => c.hex),
          avgLuminance,
          primarySeed: primary,
          secondarySeed: secondary,
          harmonies,
          recommendedMood: avgLuminance > 0.72 ? 'daylight-frost' : 'vibrant-neon'
        });
      } catch (err) {
        cleanup();
        reject(err);
      }
    };
  });
}

export function createAmbientVideoSync(videoEl, getMood, onPaletteExtracted, intervalMs = 2500) {
  let timerId = null;
  let active = false;

  const tick = () => {
    if (!active || document.hidden || !videoEl || videoEl.paused || videoEl.readyState < 2) {
      return;
    }
    try {
      const result = extractPaletteFromMedia(videoEl);
      const mood = typeof getMood === 'function' ? getMood() : 'vibrant-neon';
      const nextPalette = result.harmonies[mood] || result.harmonies['vibrant-neon'];
      onPaletteExtracted(nextPalette, result);
    } catch {
      // Ignore transient frame decode errors
    }
  };

  return {
    start() {
      if (active) return;
      active = true;
      timerId = window.setInterval(tick, Math.max(1000, intervalMs));
    },
    stop() {
      active = false;
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    },
    isRunning() {
      return active;
    }
  };
}
