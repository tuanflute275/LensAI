import { TextStyle } from 'react-native';

export const FontFamily = {
  regular: 'System',
  medium: 'System',
  semibold: 'System',
  bold: 'System',
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  base: 14,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
} as const;

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;

export const Typography = {
  displayLarge: {
    fontSize: FontSize['4xl'],
    fontWeight: '700' as TextStyle['fontWeight'],
    lineHeight: FontSize['4xl'] * LineHeight.tight,
    letterSpacing: -0.5,
  },
  displayMedium: {
    fontSize: FontSize['3xl'],
    fontWeight: '700' as TextStyle['fontWeight'],
    lineHeight: FontSize['3xl'] * LineHeight.tight,
    letterSpacing: -0.3,
  },
  headlineLarge: {
    fontSize: FontSize['2xl'],
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: FontSize['2xl'] * LineHeight.tight,
  },
  headlineMedium: {
    fontSize: FontSize.xl,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: FontSize.xl * LineHeight.normal,
  },
  headlineSmall: {
    fontSize: FontSize.lg,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: FontSize.lg * LineHeight.normal,
  },
  titleLarge: {
    fontSize: FontSize.md,
    fontWeight: '600' as TextStyle['fontWeight'],
    lineHeight: FontSize.md * LineHeight.normal,
  },
  titleMedium: {
    fontSize: FontSize.base,
    fontWeight: '500' as TextStyle['fontWeight'],
    lineHeight: FontSize.base * LineHeight.normal,
    letterSpacing: 0.1,
  },
  bodyLarge: {
    fontSize: FontSize.md,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: FontSize.md * LineHeight.relaxed,
  },
  bodyMedium: {
    fontSize: FontSize.base,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: FontSize.base * LineHeight.relaxed,
  },
  bodySmall: {
    fontSize: FontSize.sm,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: FontSize.sm * LineHeight.relaxed,
  },
  labelLarge: {
    fontSize: FontSize.base,
    fontWeight: '500' as TextStyle['fontWeight'],
    lineHeight: FontSize.base * LineHeight.normal,
    letterSpacing: 0.1,
  },
  labelMedium: {
    fontSize: FontSize.sm,
    fontWeight: '500' as TextStyle['fontWeight'],
    lineHeight: FontSize.sm * LineHeight.normal,
    letterSpacing: 0.5,
  },
  labelSmall: {
    fontSize: FontSize.xs,
    fontWeight: '500' as TextStyle['fontWeight'],
    lineHeight: FontSize.xs * LineHeight.normal,
    letterSpacing: 0.5,
  },
  caption: {
    fontSize: FontSize.xs,
    fontWeight: '400' as TextStyle['fontWeight'],
    lineHeight: FontSize.xs * LineHeight.relaxed,
    letterSpacing: 0.4,
  },
} as const;
