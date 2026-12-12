import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { SCORE_EXCELLENT, SCORE_GOOD, SCORE_FAIR } from '../../constants/config';

interface ScoreIndicatorProps {
  label: string;
  score: number;
  compact?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= SCORE_EXCELLENT) return Colors.scoreExcellent;
  if (score >= SCORE_GOOD) return Colors.scoreGood;
  if (score >= SCORE_FAIR) return Colors.scoreFair;
  return Colors.scorePoor;
}

export function ScoreIndicator({ label, score, compact = false }: ScoreIndicatorProps) {
  const color = getScoreColor(score);

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Text style={[styles.compactLabel]}>{label}</Text>
        <Text style={[styles.compactScore, { color }]}>{score}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.score, { color }]}>{score}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${score}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const color = getScoreColor(score);
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${score}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...Typography.labelMedium, color: Colors.textSecondary },
  score: { ...Typography.labelLarge, fontWeight: '700' },
  track: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 2 },

  compactContainer: {
    alignItems: 'center',
    gap: 2,
  },
  compactLabel: {
    ...Typography.labelSmall,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  compactScore: {
    fontSize: 18,
    fontWeight: '700',
  },
});
