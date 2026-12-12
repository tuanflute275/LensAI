export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: number;
  settings: UserSettings;
  stats: UserStats;
}

export interface UserSettings {
  language: 'vi' | 'en';
  darkMode: boolean;
  showGrid: boolean;
  showScores: boolean;
  hapticFeedback: boolean;
  autoAnalyze: boolean;
  saveToLibrary: boolean;
  analysisFrequency: 'low' | 'medium' | 'high'; // throttle camera analysis
}

export interface UserStats {
  totalPhotos: number;
  totalAnalyses: number;
  averageScore: number;
  bestScore: number;
  streak: number; // days
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  language: 'vi',
  darkMode: true,
  showGrid: true,
  showScores: true,
  hapticFeedback: true,
  autoAnalyze: true,
  saveToLibrary: true,
  analysisFrequency: 'medium',
};
