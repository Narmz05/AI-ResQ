import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

const DELAYS = [0, 100, 200, 300, 200, 100, 0];

export function WaveformBars() {
  const anims = useRef(DELAYS.map(() => new Animated.Value(4))).current;

  useEffect(() => {
    const loops = anims.map((a, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(DELAYS[i]),
          Animated.timing(a, { toValue: 20, duration: 400, useNativeDriver: false }),
          Animated.timing(a, { toValue: 4, duration: 400, useNativeDriver: false }),
        ])
      )
    );
    loops.forEach(l => l.start());
    return () => loops.forEach(l => l.stop());
  }, [anims]);

  return (
    <View style={styles.row}>
      {anims.map((a, i) => (
        <Animated.View key={i} style={[styles.bar, { height: a, opacity: 0.8 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', height: 24 },
  bar: {
    width: 3,
    marginHorizontal: 1.5,
    borderRadius: 2,
    backgroundColor: Colors.red,
  },
});
