import { GoogleGenerativeAI } from '@google/generative-ai';
import * as FileSystem from 'expo-file-system';
import type { AnalysisResult } from '../../types/ai';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';

const ANALYSIS_PROMPT = `Hãy phân tích bức ảnh này như một nhiếp ảnh gia chuyên nghiệp. Trả về JSON theo đúng cấu trúc sau, không có text thừa:

{
  "overallScore": <0-100>,
  "composition": {
    "overall": <0-100>,
    "ruleOfThirds": <0-100>,
    "headroom": <0-100>,
    "horizonAlignment": <0-100>,
    "subjectPositioning": <0-100>
  },
  "lighting": {
    "overall": <0-100>,
    "brightness": <0-100>,
    "contrast": <0-100>,
    "shadowDetail": <0-100>,
    "highlightClipping": <0-100>,
    "lightDirection": "front" | "side" | "back" | "top" | "unknown"
  },
  "quality": {
    "overall": <0-100>,
    "sharpness": <0-100>,
    "exposure": <0-100>,
    "noise": <0-100>,
    "colorBalance": <0-100>
  },
  "highlights": ["điểm tốt bằng tiếng Việt"],
  "improvements": ["cần cải thiện bằng tiếng Việt"],
  "recommendations": [
    {
      "type": "composition" | "lighting" | "quality" | "pose",
      "message": "hướng dẫn ngắn gọn bằng tiếng Việt",
      "priority": "high" | "medium" | "low"
    }
  ]
}

Cho điểm thực tế, khách quan. highlights và improvements tối đa 3 mục mỗi loại. recommendations tối đa 4 mục.`;

export async function analyzePhotoWithGemini(imageUri: string): Promise<AnalysisResult> {
  if (!API_KEY) throw new Error('Gemini API key chưa được cấu hình');

  // Read image as base64
  const base64 = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // Detect mime type from URI
  const mimeType = imageUri.toLowerCase().includes('.png') ? 'image/png' : 'image/jpeg';

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const result = await model.generateContent([
    ANALYSIS_PROMPT,
    { inlineData: { data: base64, mimeType } },
  ]);

  const text = result.response.text();

  // Extract JSON from response (Gemini sometimes wraps in markdown)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Gemini không trả về JSON hợp lệ');

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    overallScore: clamp(parsed.overallScore ?? 70),
    composition: {
      overall: clamp(parsed.composition?.overall ?? 70),
      ruleOfThirds: clamp(parsed.composition?.ruleOfThirds ?? 70),
      headroom: clamp(parsed.composition?.headroom ?? 70),
      horizonAlignment: clamp(parsed.composition?.horizonAlignment ?? 70),
      subjectPositioning: clamp(parsed.composition?.subjectPositioning ?? 70),
    },
    lighting: {
      overall: clamp(parsed.lighting?.overall ?? 70),
      brightness: clamp(parsed.lighting?.brightness ?? 70),
      contrast: clamp(parsed.lighting?.contrast ?? 70),
      shadowDetail: clamp(parsed.lighting?.shadowDetail ?? 70),
      highlightClipping: clamp(parsed.lighting?.highlightClipping ?? 70),
      lightDirection: parsed.lighting?.lightDirection ?? 'unknown',
    },
    quality: {
      overall: clamp(parsed.quality?.overall ?? 70),
      sharpness: clamp(parsed.quality?.sharpness ?? 70),
      exposure: clamp(parsed.quality?.exposure ?? 70),
      noise: clamp(parsed.quality?.noise ?? 70),
      colorBalance: clamp(parsed.quality?.colorBalance ?? 70),
    },
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights.slice(0, 3) : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
    recommendations: Array.isArray(parsed.recommendations)
      ? parsed.recommendations.slice(0, 4).map((r: any) => ({
          type: r.type ?? 'composition',
          message: r.message ?? '',
          messageEn: r.message ?? '',
          priority: r.priority ?? 'medium',
        }))
      : [],
    timestamp: Date.now(),
    subjectDetected: false,
    faceDetected: false,
    bodyDetected: false,
  };
}

function clamp(val: number): number {
  return Math.min(100, Math.max(0, Math.round(val)));
}
