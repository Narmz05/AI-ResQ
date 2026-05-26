import React, { useEffect, useRef } from 'react';
import { Pressable, Animated, StyleSheet, View } from 'react-native';
import { Colors } from '../constants/colors';

type Props = { value: boolean; onToggle: (v: boolean) => void };

export function Toggle({ value, onToggle }: Props) {
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(x, {
      toValue: value ? 1 : 0,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [value, x]);

  const translateX = x.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <Pressable onPress={() => onToggle(!value)} style={[styles.track, value && styles.trackOn]}>
      <Animated.View style={[styles.thumb, { transform: [{ translateX }] }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    padding: 2,
  },
  trackOn: { backgroundColor: 'rgba(232,28,28,0.6)' },
  thumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
});
