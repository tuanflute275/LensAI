import type { AnalysisResult, RealtimeAnalysis, Recommendation, FrameData } from '../../types/ai';
import { analyzeComposition, getCompositionRecommendations } from './compositionAnalyzer';
import { analyzeLighting, getLightingRecommendations } from './lightingAnalyzer';

interface RealtimeInput {
  frameWidth: number;
  frameHeight: number;
  subjectBounds?: { x: number; y: number; width: number; height: number };
  facePosition?: { x: number; y: number; width: number; height: number; confidence: number };
  horizonY?: number;
  pixelStats?: {
    meanBrightness: number;
    stdBrightness: number;
    highlightRatio: number;
    shadowRatio: number;
  };
}

/**
 * Main recommendation engine — combines all analyzer outputs.
 * Returns a RealtimeAnalysis suitable for camera overlay UI.
 */
export function buildRealtimeAnalysis(input: RealtimeInput): RealtimeAnalysis {
  const compositionScore = analyzeComposition({
    frameWidth: input.frameWidth,
    frameHeight: input.frameHeight,
    subjectBounds: input.subjectBounds,
    facePosition: input.facePosition,
    horizonY: input.horizonY,
  });

  const lightingScore = input.pixelStats
    ? analyzeLighting(input.pixelStats)
    : null;

  const compRecs = getCompositionRecommendations(compositionScore, {
    frameWidth: input.frameWidth,
    frameHeight: input.frameHeight,
    subjectBounds: input.subjectBounds,
    facePosition: input.facePosition,
    horizonY: input.horizonY,
  });

  const lightRecs = lightingScore ? getLightingRecommendations(lightingScore) : [];

  // Build all recommendations sorted by priority
  const allRecs: Recommendation[] = [
    ...compRecs.map((r, i) => ({
      type: 'composition' as const,
      message: r.messageVi,
      messageEn: r.messageEn,
      priority: r.priority,
    })),
    ...lightRecs.map((r) => ({
      type: 'lighting' as const,
      message: r.messageVi,
      messageEn: r.messageEn,
      priority: r.priority,
    })),
  ].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  const compositionOverall = compositionScore.overall;
  const lightingOverall = lightingScore?.overall ?? 65;
  const poseScore = input.facePosition ? 70 : null; // Placeholder — real pose analysis via ML model
  const framingScore = compositionScore.ruleOfThirds;

  return {
    compositionScore: compositionOverall,
    lightingScore: lightingOverall,
    poseScore,
    framingScore,
    topInstruction: allRecs[0] ?? null,
    subjectBounds: input.subjectBounds,
    facePosition: input.facePosition,
    horizonLine: input.horizonY,
    isOptimal: compositionOverall >= 80 && lightingOverall >= 80,
  };
}

/**
 * Build a full AnalysisResult for the Photo Analyzer screen.
 */
export function buildFullAnalysis(input: RealtimeInput): AnalysisResult {
  const composition = analyzeComposition({
    frameWidth: input.frameWidth,
    frameHeight: input.frameHeight,
    subjectBounds: input.subjectBounds,
    facePosition: input.facePosition,
    horizonY: input.horizonY,
  });

  const lighting = input.pixelStats
    ? analyzeLighting(input.pixelStats)
    : {
        brightness: 65,
        contrast: 65,
        shadowDetail: 65,
        highlightClipping: 65,
        lightDirection: 'unknown' as const,
        overall: 65,
      };

  const quality = {
    sharpness: 75,    // Placeholder — requires blur detection model
    exposure: scoreBrightnessAsExposure(input.pixelStats?.meanBrightness ?? 128),
    noise: 75,        // Placeholder — requires noise detection
    colorBalance: 75, // Placeholder
    overall: 75,
  };

  const compRecs = getCompositionRecommendations(composition, {
    frameWidth: input.frameWidth,
    frameHeight: input.frameHeight,
    subjectBounds: input.subjectBounds,
    facePosition: input.facePosition,
    horizonY: input.horizonY,
  });

  const lightRecs = getLightingRecommendations(lighting);

  const recommendations: Recommendation[] = [
    ...compRecs.map((r) => ({
      type: 'composition' as const,
      message: r.messageVi,
      messageEn: r.messageEn,
      priority: r.priority,
    })),
    ...lightRecs.map((r) => ({
      type: 'lighting' as const,
      message: r.messageVi,
      messageEn: r.messageEn,
      priority: r.priority,
    })),
  ].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  const overallScore = Math.round(
    composition.overall * 0.35 +
    lighting.overall * 0.30 +
    quality.overall * 0.35,
  );

  const highlights: string[] = [];
  const improvements: string[] = [];

  if (composition.overall >= 75) highlights.push('Bố cục ảnh tốt');
  else improvements.push('Bố cục cần cải thiện — ' + (compRecs[0]?.messageVi ?? 'thử góc khác'));

  if (lighting.overall >= 75) highlights.push('Ánh sáng đẹp');
  else improvements.push('Ánh sáng chưa tối ưu — ' + (lightRecs[0]?.messageVi ?? 'tìm thêm ánh sáng'));

  if (quality.sharpness >= 75) highlights.push('Ảnh sắc nét');

  return {
    overallScore,
    composition,
    lighting,
    quality,
    recommendations,
    highlights,
    improvements,
    timestamp: Date.now(),
    subjectDetected: !!input.subjectBounds,
    faceDetected: !!input.facePosition,
    bodyDetected: !!input.subjectBounds,
  };
}

function scoreBrightnessAsExposure(mean: number): number {
  if (mean >= 100 && mean <= 160) return 90;
  if (mean < 100) return Math.round(50 + (mean / 100) * 40);
  return Math.round(Math.max(30, 90 - ((mean - 160) / 95) * 60));
}
