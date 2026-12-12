import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { BorderRadius, Spacing } from '../../theme/spacing';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  haptic = true,
}: ButtonProps) {
  const handlePress = () => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const sizeStyle = sizes[size];
  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={handlePress}
        disabled={isDisabled}
        style={[fullWidth && { width: '100%' }, style]}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={isDisabled ? ['#3A3A4A', '#2A2A3A'] : Colors.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.base, sizeStyle.container]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.textPrimary} size="small" />
          ) : (
            <Text style={[styles.text, sizeStyle.text, textStyle]}>{label}</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={isDisabled}
      style={[
        styles.base,
        sizeStyle.container,
        variantStyles[variant],
        isDisabled && styles.disabled,
        fullWidth && { width: '100%' },
        style,
      ]}
      activeOpacity={0.75}
    >
      {loading ? (
        <ActivityIndicator color={Colors.textPrimary} size="small" />
      ) : (
        <Text
          style={[
            styles.text,
            sizeStyle.text,
            variant === 'ghost' && styles.ghostText,
            variant === 'danger' && styles.dangerText,
            textStyle,
          ]}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.xl,
  },
  text: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  ghostText: { color: Colors.primary },
  dangerText: { color: Colors.error },
  disabled: { opacity: 0.4 },
});

const variantStyles = StyleSheet.create({
  secondary: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.bgSurface,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: Colors.bgElevated,
    borderWidth: 1,
    borderColor: Colors.error,
  },
});

const sizes = {
  sm: {
    container: { paddingHorizontal: Spacing[3], paddingVertical: Spacing[1.5], minHeight: 32 } as ViewStyle,
    text: { fontSize: 13 } as TextStyle,
  },
  md: {
    container: { paddingHorizontal: Spacing[5], paddingVertical: Spacing[3], minHeight: 48 } as ViewStyle,
    text: {} as TextStyle,
  },
  lg: {
    container: { paddingHorizontal: Spacing[8], paddingVertical: Spacing[4], minHeight: 56 } as ViewStyle,
    text: { fontSize: 17 } as TextStyle,
  },
};
