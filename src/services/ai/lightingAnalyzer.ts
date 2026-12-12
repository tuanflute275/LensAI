import type { LightingScore } from '../../types/ai';

interface PixelStats {
  meanBrightness: number;   // 0-255
  stdBrightness: number;    // standard deviation
  highlightRatio: number;   // ratio of pixels > 240
  shadowRatio: number;      // ratio of pixels < 15
  dominantLight?: 'left' | 'right' | 'top' | 'bottom' | 'front' | 'back';
}

/**
 * Rule-based lighting analyzer using pixel statistics.
 * Input: pixel statistics derived from camera frame or image.
 */
export function analyzeLighting(stats: PixelStats): LightingScore {
  const brightness = scoreBrightness(stats.meanBrightness);
  const contrast = scoreContrast(stats.stdBrightness);
  const highlightClipping = scoreHighlightClipping(stats.highlightRatio);
  const shadowDetail = scoreShadowDetail(stats.shadowRatio);
  const lightDirection = determineLightDirection(stats);

  const overall = Math.round(
    brightness * 0.30 +
    contrast * 0.25 +
    highlightClipping * 0.25 +
    shadowDetail * 0.20,
  );

  return {
    brightness,
    contrast,
    shadowDetail,
    highlightClipping,
    lightDirection,
    overall,
  };
}

function scoreBrightness(mean: number): number {
  // Ideal: 100-160 (not too dark, not blown out)
  if (mean >= 100 && mean <= 160) return 100;
  if (mean < 100) return Math.round((mean / 100) * 100);
  // Over-exposed
  return Math.round(Math.max(0, 100 - ((mean - 160) / 95) * 100));
}

function scoreContrast(std: number): number {
  // Good contrast: std 40-80
  if (std >= 40 && std <= 80) return 100;
  if (std < 40) return Math.round((std / 40) * 100);
  return Math.round(Math.max(0, 100 - ((std - 80) / 80) * 100));
}

function scoreHighlightClipping(ratio: number): number {
  // Less than 2% blown pixels is acceptable
  if (ratio <= 0.02) return 100;
  if (ratio <= 0.1) return Math.round(100 - (ratio / 0.1) * 50);
  return Math.round(Math.max(0, 50 - ((ratio - 0.1) / 0.1) * 50));
}

function scoreShadowDetail(ratio: number): number {
  // Less than 5% pure black is acceptable
  if (ratio <= 0.05) return 100;
  if (ratio <= 0.2) return Math.round(100 - (ratio / 0.2) * 50);
  return Math.round(Math.max(0, 50 - ((ratio - 0.2) / 0.3) * 50));
}

function determineLightDirection(stats: PixelStats): LightingScore['lightDirection'] {
  if (stats.dominantLight) {
    switch (stats.dominantLight) {
      case 'front': return 'front';
      case 'back': return 'back';
      case 'left':
      case 'right': return 'side';
      case 'top': return 'top';
      default: return 'unknown';
    }
  }
  return 'unknown';
}

export function getLightingRecommendations(
  score: LightingScore,
): Array<{ messageVi: string; messageEn: string; priority: 'high' | 'medium' | 'low' }> {
  const recs: Array<{ messageVi: string; messageEn: string; priority: 'high' | 'medium' | 'low' }> = [];

  if (score.brightness < 50) {
    recs.push({ messageVi: 'Ảnh quá tối — hãy di chuyển đến nơi có nhiều ánh sáng hơn', messageEn: 'Too dark — move to a brighter location', priority: 'high' });
  } else if (score.brightness < 70) {
    recs.push({ messageVi: 'Nên tìm thêm ánh sáng để ảnh sáng hơn', messageEn: 'Find more light for a brighter photo', priority: 'medium' });
  }

  if (score.highlightClipping < 60) {
    recs.push({ messageVi: 'Ánh sáng quá mạnh — tránh ánh nắng trực tiếp hoặc quay lưng lại với nguồn sáng', messageEn: 'Too much light — avoid direct sunlight or turn away from the light source', priority: 'high' });
  }

  if (score.lightDirection === 'back') {
    recs.push({ messageVi: 'Nguồn sáng đang chiếu từ phía sau — hãy quay mặt về phía ánh sáng', messageEn: 'Light is behind you — turn to face the light source', priority: 'medium' });
  }

  if (score.contrast < 50) {
    recs.push({ messageVi: 'Ảnh thiếu độ tương phản — tìm góc ánh sáng khác tốt hơn', messageEn: 'Low contrast — try a different lighting angle', priority: 'low' });
  }

  return recs;
}

/**
 * Compute basic pixel stats from a Uint8ClampedArray (RGBA).
 * This runs on the JS thread — keep the sample size small.
 */
export function computePixelStats(
  pixelData: Uint8ClampedArray,
  width: number,
  height: number,
  sampleStep = 4, // sample every Nth pixel for performance
): PixelStats {
  let sum = 0;
  let count = 0;
  let highlightCount = 0;
  let shadowCount = 0;

  for (let i = 0; i < pixelData.length; i += 4 * sampleStep) {
    const r = pixelData[i];
    const g = pixelData[i + 1];
    const b = pixelData[i + 2];
    // Perceived brightness (ITU-R BT.601)
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    sum += luma;
    count++;
    if (luma > 240) highlightCount++;
    if (luma < 15) shadowCount++;
  }

  const mean = sum / count;
  let variance = 0;
  for (let i = 0; i < pixelData.length; i += 4 * sampleStep) {
    const r = pixelData[i];
    const g = pixelData[i + 1];
    const b = pixelData[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    variance += Math.pow(luma - mean, 2);
  }
  const std = Math.sqrt(variance / count);

  return {
    meanBrightness: mean,
    stdBrightness: std,
    highlightRatio: highlightCount / count,
    shadowRatio: shadowCount / count,
  };
}
