import React from 'react';
import { View, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Colors } from '../constants/colors';

type Props = { percent: number };

export function ProgressBar({ percent }: Props) {
  const w = Math.max(0, Math.min(100, percent));
  return (
    <View style={styles.track}>
      <LinearGradient
        colors={[Colors.red, Colors.red2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.fill, { width: `${w}%` }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 3,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: { height: 3, borderRadius: 4 },
});
