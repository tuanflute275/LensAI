export type AnalysisPriority = 'high' | 'medium' | 'low';
export type RecommendationType = 'composition' | 'pose' | 'lighting' | 'framing' | 'distance' | 'angle';

export interface Recommendation {
  type: RecommendationType;
  message: string;        // Short, actionable instruction in Vietnamese
  messageEn: string;      // English version
  priority: AnalysisPriority;
  icon?: string;          // Optional icon name
}

export interface CompositionScore {
  ruleOfThirds: number;       // 0-100
  headroom: number;           // 0-100
  horizonAlignment: number;   // 0-100
  subjectPositioning: number; // 0-100
  backgroundDistraction: number; // 0-100 (100 = no distraction)
  overall: number;            // 0-100
}

export interface LightingScore {
  brightness: number;         // 0-100
  contrast: number;           // 0-100
  shadowDetail: number;       // 0-100
  highlightClipping: number;  // 0-100 (100 = no clipping)
  lightDirection: 'front' | 'back' | 'side' | 'top' | 'unknown';
  overall: number;            // 0-100
}

export interface PoseScore {
  bodyOrientation: number;    // 0-100
  headPosition: number;       // 0-100
  shoulderAlignment: number;  // 0-100
  armPosition: number;        // 0-100
  legPosition: number;        // 0-100
  overall: number;            // 0-100
}

export interface QualityScore {
  sharpness: number;    // 0-100
  exposure: number;     // 0-100
  noise: number;        // 0-100 (100 = no noise)
  colorBalance: number; // 0-100
  overall: number;      // 0-100
}

export interface AnalysisResult {
  overallScore: number;
  composition: CompositionScore;
  lighting: LightingScore;
  pose?: PoseScore;
  quality: QualityScore;
  recommendations: Recommendation[];
  highlights: string[];     // Things that are good
  improvements: string[];   // Things to improve
  timestamp: number;
  // null means not enough data to determine
  subjectDetected: boolean;
  faceDetected: boolean;
  bodyDetected: boolean;
}

export interface RealtimeAnalysis {
  compositionScore: number;   // 0-100, simplified for realtime
  lightingScore: number;
  poseScore: number | null;   // null if no person detected
  framingScore: number;
  topInstruction: Recommendation | null; // Most important instruction to show
  subjectBounds?: SubjectBounds;
  facePosition?: FacePosition;
  horizonLine?: number;       // y-coordinate ratio 0-1, null if not detected
  isOptimal: boolean;         // true if all scores >= 80
}

export interface SubjectBounds {
  x: number;      // ratio 0-1
  y: number;      // ratio 0-1
  width: number;  // ratio 0-1
  height: number; // ratio 0-1
}

export interface FacePosition {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number; // 0-1
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  imageUri?: string;
}

export interface AIConversation {
  id: string;
  messages: AIMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface PoseRecommendation {
  poseId: string;
  confidence: number;
  reason: string;
}
