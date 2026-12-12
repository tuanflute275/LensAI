import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { DeviceMotion } from 'expo-sensors';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';

const LEVEL_THRESHOLD = 2; // degrees — green zone

export function HorizonLevel() {
  const [roll, setRoll] = useState(0);   // left/right tilt (gamma)
  const [pitch, setPitch] = useState(0); // forward/back tilt (beta)

  useEffect(() => {
    DeviceMotion.setUpdateInterval(100);
    const sub = DeviceMotion.addListener(({ rotation }) => {
      if (!rotation) return;
      // gamma = roll (left-right), beta = pitch (forward-back)
      const rollDeg = (rotation.gamma * 180) / Math.PI;
      const pitchDeg = (rotation.beta * 180) / Math.PI;
      setRoll(Math.round(rollDeg * 10) / 10);
      setPitch(Math.round(pitchDeg * 10) / 10);
    });
    return () => sub.remove();
  }, []);

  const isLevel = Math.abs(roll) <= LEVEL_THRESHOLD;
  const lineColor = isLevel ? Colors.success : Math.abs(roll) <= 5 ? Colors.warning : Colors.error;

  // Offset the line by roll angle — max ±40px visual shift
  const lineOffset = Math.max(-40, Math.min(40, roll * 2));

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Bubble level line */}
      <View style={[styles.line, { borderColor: lineColor, transform: [{ rotate: `${-roll}deg` }] }]} />

      {/* Center dot */}
      <View style={[styles.centerDot, { backgroundColor: lineColor }]} />

      {/* Degree readout */}
      <View style={styles.readout}>
        <Text style={[styles.readoutText, { color: lineColor }]}>
          {isLevel ? '■ Level' : `${roll > 0 ? '+' : ''}${roll.toFixed(1)}°`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    position: 'absolute',
    left: '15%',
    right: '15%',
    borderTopWidth: 1.5,
    borderStyle: 'solid',
    opacity: 0.85,
  },
  centerDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.9,
  },
  readout: {
    position: 'absolute',
    bottom: 180,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  readoutText: {
    ...Typography.labelSmall,
    fontVariant: ['tabular-nums'],
  },
});
