import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import type { RealtimeAnalysis } from '../../types/ai';
import { CompositionGrid } from './CompositionGrid';
import { ScoreIndicator } from './ScoreIndicator';

interface CameraOverlayProps {
  analysis: RealtimeAnalysis | null;
  showGrid: boolean;
  showScores: boolean;
  frameWidth: number;
  frameHeight: number;
}

export function CameraOverlay({
  analysis,
  showGrid,
  showScores,
  frameWidth,
  frameHeight,
}: CameraOverlayProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <CompositionGrid visible={showGrid} />

      {analysis && (
        <>
          {/* Subject bounding box */}
          {analysis.subjectBounds && (
            <View
              style={[
                styles.subjectBox,
                {
                  left: `${analysis.subjectBounds.x * 100}%`,
                  top: `${analysis.subjectBounds.y * 100}%`,
                  width: `${analysis.subjectBounds.width * 100}%`,
                  height: `${analysis.subjectBounds.height * 100}%`,
                  borderColor: analysis.isOptimal ? Colors.success : Colors.primary,
                },
              ]}
            />
          )}

          {/* Face position guide */}
          {analysis.facePosition && (
            <View
              style={[
                styles.faceBox,
                {
                  left: `${analysis.facePosition.x * 100}%`,
                  top: `${analysis.facePosition.y * 100}%`,
                  width: `${analysis.facePosition.width * 100}%`,
                  height: `${analysis.facePosition.height * 100}%`,
                },
              ]}
            />
          )}

          {/* Horizon line */}
          {analysis.horizonLine !== undefined && analysis.horizonLine !== null && (
            <View
              style={[
                styles.horizonLine,
                {
                  top: `${analysis.horizonLine * 100}%`,
                  borderColor: analysis.isOptimal ? Colors.success : Colors.accentDark,
                },
              ]}
            />
          )}

          {/* Top instruction banner */}
          {analysis.topInstruction && !analysis.isOptimal && (
            <View style={styles.instructionContainer}>
              <BlurView intensity={40} tint="dark" style={styles.instructionBlur}>
                <Text style={styles.instructionText}>
                  {analysis.topInstruction.message}
                </Text>
              </BlurView>
            </View>
          )}

          {/* Optimal badge */}
          {analysis.isOptimal && (
            <View style={styles.optimalContainer}>
              <BlurView intensity={40} tint="dark" style={styles.optimalBlur}>
                <Text style={styles.optimalText}>✓ Bố cục tốt</Text>
              </BlurView>
            </View>
          )}

          {/* Score panel */}
          {showScores && (
            <View style={styles.scorePanel}>
              <ScoreIndicator label="Bố cục" score={analysis.compositionScore} compact />
              <View style={styles.scoreDivider} />
              <ScoreIndicator label="Ánh sáng" score={analysis.lightingScore} compact />
              {analysis.poseScore !== null && (
                <>
                  <View style={styles.scoreDivider} />
                  <ScoreIndicator label="Tư thế" score={analysis.poseScore} compact />
                </>
              )}
              <View style={styles.scoreDivider} />
              <ScoreIndicator label="Khung" score={analysis.framingScore} compact />
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  subjectBox: {
    position: 'absolute',
    borderWidth: 1.5,
    borderRadius: 4,
  },
  faceBox: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: Colors.overlayFace,
    borderRadius: 3,
  },
  horizonLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
  },
  instructionContainer: {
    position: 'absolute',
    bottom: 120,
    left: Spacing[4],
    right: Spacing[4],
    alignItems: 'center',
  },
  instructionBlur: {
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[3],
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  instructionText: {
    ...Typography.titleMedium,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  optimalContainer: {
    position: 'absolute',
    bottom: 120,
    left: Spacing[4],
    right: Spacing[4],
    alignItems: 'center',
  },
  optimalBlur: {
    paddingHorizontal: Spacing[5],
    paddingVertical: Spacing[2],
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  optimalText: {
    ...Typography.labelLarge,
    color: Colors.success,
  },
  scorePanel: {
    position: 'absolute',
    top: Spacing[4],
    left: Spacing[4],
    right: Spacing[4],
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing[3],
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing[2],
    paddingHorizontal: Spacing[4],
  },
  scoreDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
});
