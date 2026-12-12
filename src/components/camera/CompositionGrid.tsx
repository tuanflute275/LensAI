import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';

interface CompositionGridProps {
  visible: boolean;
}

export function CompositionGrid({ visible }: CompositionGridProps) {
  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Vertical lines at 1/3 and 2/3 */}
      <View style={[styles.line, styles.vertLeft]} />
      <View style={[styles.line, styles.vertRight]} />
      {/* Horizontal lines at 1/3 and 2/3 */}
      <View style={[styles.line, styles.horizTop]} />
      <View style={[styles.line, styles.horizBottom]} />
      {/* Intersection dots */}
      <View style={[styles.dot, { left: '33.33%', top: '33.33%' }]} />
      <View style={[styles.dot, { left: '66.66%', top: '33.33%' }]} />
      <View style={[styles.dot, { left: '33.33%', top: '66.66%' }]} />
      <View style={[styles.dot, { left: '66.66%', top: '66.66%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    backgroundColor: Colors.overlayGrid,
  },
  vertLeft: {
    left: '33.33%',
    top: 0,
    bottom: 0,
    width: 0.7,
  },
  vertRight: {
    left: '66.66%',
    top: 0,
    bottom: 0,
    width: 0.7,
  },
  horizTop: {
    top: '33.33%',
    left: 0,
    right: 0,
    height: 0.7,
  },
  horizBottom: {
    top: '66.66%',
    left: 0,
    right: 0,
    height: 0.7,
  },
  dot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255,255,255,0.6)',
    marginLeft: -2.5,
    marginTop: -2.5,
  },
});
