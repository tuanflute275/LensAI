import React from 'react';
import { Text, StyleSheet, type TextStyle } from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography as TypographyStyles } from '../../theme/typography';

type VariantKey = keyof typeof TypographyStyles;

interface TypographyProps {
  variant?: VariantKey;
  color?: string;
  children: React.ReactNode;
  style?: TextStyle;
  numberOfLines?: number;
  align?: 'left' | 'center' | 'right';
}

export function TypographyText({
  variant = 'bodyMedium',
  color,
  children,
  style,
  numberOfLines,
  align = 'left',
}: TypographyProps) {
  return (
    <Text
      style={[
        TypographyStyles[variant],
        { color: color ?? Colors.textPrimary, textAlign: align },
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}
