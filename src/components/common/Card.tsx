import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { Colors } from '../../theme/colors';
import { BorderRadius, Shadow, Spacing } from '../../theme/spacing';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  padding?: keyof typeof Spacing;
}

export function Card({ children, style, elevated = false, padding = 4 }: CardProps) {
  return (
    <View
      style={[
        styles.base,
        elevated && styles.elevated,
        { padding: Spacing[padding] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: Colors.bgCard,
    borderRadius: BorderRadius['2xl'],
    borderWidth: 1,
    borderColor: Colors.bgSurface,
  },
  elevated: {
    backgroundColor: Colors.bgElevated,
    ...Shadow.md,
  },
});
