import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const Config = {
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? 'http://localhost:8000') as string,
  apiVersion: (process.env.EXPO_PUBLIC_API_VERSION ?? 'v1') as string,
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') as 'development' | 'preview' | 'production',
  isDev: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') === 'development',
} as const;

export const API_BASE = `${Config.apiUrl}/api/${Config.apiVersion}`;

// Camera analysis throttle (ms between analyses)
export const ANALYSIS_THROTTLE = {
  low: 2000,
  medium: 1000,
  high: 500,
} as const;

// Max image dimensions before upload (to save bandwidth)
export const MAX_IMAGE_DIMENSION = 1920;
export const MAX_UPLOAD_SIZE_MB = 10;

// Pose overlay
export const POSE_OVERLAY_OPACITY = 0.65;
export const POSE_WIREFRAME_COLOR = '#7B6CF6';

// Score thresholds
export const SCORE_EXCELLENT = 90;
export const SCORE_GOOD = 70;
export const SCORE_FAIR = 50;
