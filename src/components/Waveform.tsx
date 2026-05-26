import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface Props {
  active: boolean;
  barCount?: number;
}

export const Waveform = ({ active, barCount = 7 }: Props) => {
  const animations = useRef(Array.from({ length: barCount }).map(() => new Animated.Value(4))).current;

  useEffect(() => {
    if (!active) {
      animations.forEach(anim => {
        Animated.timing(anim, {
          toValue: 4,
          duration: 300,
          useNativeDriver: false,
        }).start();
      });
      return;
    }

    const runAnimation = () => {
      const staggerAnims = animations.map((anim, index) => {
        return Animated.sequence([
          Animated.delay(index * 100),
          Animated.loop(
            Animated.sequence([
              Animated.timing(anim, { toValue: 20, duration: 550, useNativeDriver: false }),
              Animated.timing(anim, { toValue: 4, duration: 550, useNativeDriver: false }),
            ])
          )
        ]);
      });
      Animated.parallel(staggerAnims).start();
    };

    runAnimation();
    
    return () => {
      animations.forEach(anim => anim.stopAnimation());
    };
  }, [active]);

  return (
    <View style={styles.container}>
      {animations.map((anim, i) => (
        <Animated.View key={i} style={[styles.bar, { height: anim }]} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 20, // Max height
  },
  bar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: '#e81c1c',
  },
});
