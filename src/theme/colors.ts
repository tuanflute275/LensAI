export const Colors = {
  // Primary palette
  primary: '#7B6CF6',       // Electric Violet
  primaryLight: '#A99BF8',
  primaryDark: '#5A4ED4',

  // Accent
  accent: '#00D4FF',        // Electric Blue
  accentLight: '#66E5FF',
  accentDark: '#0099BB',

  // Backgrounds
  bgDark: '#0A0A0F',        // Near Black
  bgCard: '#13131A',
  bgElevated: '#1C1C27',
  bgSurface: '#252533',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0B8',
  textMuted: '#606075',
  textInverse: '#0A0A0F',

  // Semantic
  success: '#22C55E',
  successLight: '#86EFAC',
  warning: '#F97316',
  warningLight: '#FED7AA',
  error: '#EF4444',
  errorLight: '#FCA5A5',
  info: '#3B82F6',

  // Score colors
  scoreExcellent: '#22C55E',  // 90-100
  scoreGood: '#84CC16',       // 70-89
  scoreFair: '#F97316',       // 50-69
  scorePoor: '#EF4444',       // 0-49

  // Camera overlay
  overlayGrid: 'rgba(255,255,255,0.3)',
  overlayGuide: 'rgba(0,212,255,0.8)',
  overlayFace: 'rgba(123,108,246,0.8)',
  overlayWarning: 'rgba(249,115,22,0.8)',

  // Gradients (as arrays for LinearGradient)
  gradientPrimary: ['#7B6CF6', '#5A4ED4'] as [string, string],
  gradientDark: ['#0A0A0F', '#13131A'] as [string, string],
  gradientCard: ['#13131A', '#1C1C27'] as [string, string],
  gradientAccent: ['#00D4FF', '#7B6CF6'] as [string, string],

  // Transparent
  transparent: 'transparent',
  overlay: 'rgba(0,0,0,0.6)',
  overlayLight: 'rgba(0,0,0,0.3)',

  // Light mode
  light: {
    bg: '#FAFAFA',
    bgCard: '#FFFFFF',
    bgElevated: '#F4F4F8',
    textPrimary: '#0A0A0F',
    textSecondary: '#4A4A5A',
    textMuted: '#9090A8',
  },
} as const;

export type ColorKey = keyof typeof Colors;
