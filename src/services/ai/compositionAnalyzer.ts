import type { CompositionScore, SubjectBounds, FacePosition } from '../../types/ai';

interface FrameData {
  frameWidth: number;
  frameHeight: number;
  subjectBounds?: SubjectBounds;   // ratio 0-1
  facePosition?: FacePosition;
  horizonY?: number;               // ratio 0-1
}

/**
 * Rule-based composition analyzer.
 * All scores computed from actual geometry — no random values.
 */
export function analyzeComposition(frame: FrameData): CompositionScore {
  const ruleOfThirds = scoreRuleOfThirds(frame);
  const headroom = scoreHeadroom(frame);
  const horizonAlignment = scoreHorizonAlignment(frame);
  const subjectPositioning = scoreSubjectPositioning(frame);
  const backgroundDistraction = 70; // Placeholder — requires scene segmentation model

  const overall = Math.round(
    ruleOfThirds * 0.30 +
    headroom * 0.20 +
    horizonAlignment * 0.20 +
    subjectPositioning * 0.20 +
    backgroundDistraction * 0.10,
  );

  return {
    ruleOfThirds,
    headroom,
    horizonAlignment,
    subjectPositioning,
    backgroundDistraction,
    overall,
  };
}

function scoreRuleOfThirds(frame: FrameData): number {
  const { subjectBounds, facePosition } = frame;

  // Use face center if available, otherwise subject center
  let subjectCenterX: number | null = null;
  let subjectCenterY: number | null = null;

  if (facePosition) {
    subjectCenterX = facePosition.x + facePosition.width / 2;
    subjectCenterY = facePosition.y + facePosition.height / 2;
  } else if (subjectBounds) {
    subjectCenterX = subjectBounds.x + subjectBounds.width / 2;
    subjectCenterY = subjectBounds.y + subjectBounds.height / 2;
  }

  if (subjectCenterX === null || subjectCenterY === null) return 50; // unknown

  // Rule of thirds intersections: (1/3, 1/3), (2/3, 1/3), (1/3, 2/3), (2/3, 2/3)
  const thirdPoints = [
    { x: 1 / 3, y: 1 / 3 },
    { x: 2 / 3, y: 1 / 3 },
    { x: 1 / 3, y: 2 / 3 },
    { x: 2 / 3, y: 2 / 3 },
  ];

  // Find closest intersection
  let minDist = Infinity;
  for (const pt of thirdPoints) {
    const dist = Math.sqrt(
      Math.pow(subjectCenterX - pt.x, 2) + Math.pow(subjectCenterY - pt.y, 2),
    );
    if (dist < minDist) minDist = dist;
  }

  // Max possible distance from any intersection ~ 0.47
  // Score: 100 at dist=0, 0 at dist >= 0.3
  const score = Math.max(0, Math.round(100 - (minDist / 0.3) * 100));
  return Math.min(100, score);
}

function scoreHeadroom(frame: FrameData): number {
  const { facePosition } = frame;
  if (!facePosition) return 50;

  const faceTop = facePosition.y;
  const faceHeight = facePosition.height;

  // Ideal headroom: 5–15% of frame height above the face top
  const headroom = faceTop; // space above face (ratio)
  const idealMin = 0.05;
  const idealMax = 0.18;

  if (headroom >= idealMin && headroom <= idealMax) return 100;
  if (headroom < idealMin) {
    // Too little headroom (face too high)
    return Math.round(Math.max(0, (headroom / idealMin) * 100));
  }
  // Too much headroom (face too low)
  const excess = headroom - idealMax;
  return Math.round(Math.max(0, 100 - (excess / 0.2) * 100));
}

function scoreHorizonAlignment(frame: FrameData): number {
  const { horizonY } = frame;
  if (horizonY === undefined || horizonY === null) return 50;

  // Ideal: horizon at 1/3 or 2/3 of frame
  const dist1 = Math.abs(horizonY - 1 / 3);
  const dist2 = Math.abs(horizonY - 2 / 3);
  const minDist = Math.min(dist1, dist2);

  // Score: 100 at dist=0, 0 at dist >= 0.15
  return Math.max(0, Math.round(100 - (minDist / 0.15) * 100));
}

function scoreSubjectPositioning(frame: FrameData): number {
  const { subjectBounds } = frame;
  if (!subjectBounds) return 50;

  const subjectCenter = subjectBounds.x + subjectBounds.width / 2;

  // Avoid subject being cut off at edges (penalty if near edges)
  const leftEdge = subjectBounds.x;
  const rightEdge = subjectBounds.x + subjectBounds.width;

  if (leftEdge < 0.03 || rightEdge > 0.97) return 20; // cut off

  // Check if subject is reasonably centered or on third
  const centerDist = Math.abs(subjectCenter - 0.5);
  const thirdDist = Math.min(Math.abs(subjectCenter - 1 / 3), Math.abs(subjectCenter - 2 / 3));
  const bestDist = Math.min(centerDist * 0.7, thirdDist); // slight preference for rule of thirds

  return Math.max(0, Math.round(100 - (bestDist / 0.25) * 100));
}

export function getCompositionRecommendations(
  score: CompositionScore,
  frame: FrameData,
): Array<{ messageVi: string; messageEn: string; priority: 'high' | 'medium' | 'low' }> {
  const recs: Array<{ messageVi: string; messageEn: string; priority: 'high' | 'medium' | 'low' }> = [];

  if (score.ruleOfThirds < 60) {
    const faceX = frame.facePosition
      ? frame.facePosition.x + frame.facePosition.width / 2
      : frame.subjectBounds
        ? frame.subjectBounds.x + frame.subjectBounds.width / 2
        : 0.5;

    if (faceX < 0.4) {
      recs.push({ messageVi: 'Di chuyển chủ thể sang phải một chút', messageEn: 'Move subject slightly to the right', priority: 'high' });
    } else if (faceX > 0.6) {
      recs.push({ messageVi: 'Di chuyển chủ thể sang trái một chút', messageEn: 'Move subject slightly to the left', priority: 'high' });
    } else {
      recs.push({ messageVi: 'Đưa chủ thể vào vị trí 1/3 khung hình', messageEn: 'Place subject at a rule-of-thirds position', priority: 'medium' });
    }
  }

  if (score.headroom < 60 && frame.facePosition) {
    const headroom = frame.facePosition.y;
    if (headroom < 0.05) {
      recs.push({ messageVi: 'Hạ camera xuống một chút', messageEn: 'Lower the camera slightly', priority: 'high' });
    } else if (headroom > 0.2) {
      recs.push({ messageVi: 'Nâng camera lên một chút', messageEn: 'Raise the camera slightly', priority: 'medium' });
    }
  }

  if (score.horizonAlignment < 60 && frame.horizonY !== undefined) {
    recs.push({ messageVi: 'Căn thẳng đường chân trời', messageEn: 'Straighten the horizon line', priority: 'medium' });
  }

  return recs;
}
