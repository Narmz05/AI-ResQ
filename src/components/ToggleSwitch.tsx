import React, { useEffect, useRef } from 'react';
import { Animated, TouchableWithoutFeedback, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface Props {
  value: boolean;
  onValueChange: (val: boolean) => void;
}

export const ToggleSwitch = ({ value, onValueChange }: Props) => {
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 250,
      useNativeDriver: false, // Cannot use native driver for width/color animations
    }).start();
  }, [value]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <TouchableWithoutFeedback onPress={() => onValueChange(!value)}>
      <View style={styles.container}>
        {/* Background Layer for ON state */}
        <Animated.View style={[StyleSheet.absoluteFillObject, { opacity: animatedValue }]}>
          <LinearGradient
            colors={['#e81c1c', '#ff3333']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFillObject}
          />
        </Animated.View>
        
        {/* Background Layer for OFF state */}
        <Animated.View 
          style={[
            StyleSheet.absoluteFillObject, 
            { backgroundColor: 'rgba(255,255,255,0.1)', opacity: animatedValue.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }
          ]} 
        />
        
        {/* Knob */}
        <Animated.View style={[styles.knob, { transform: [{ translateX }] }]} />
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 46,
    height: 26,
    borderRadius: 13,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  knob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    ...StyleSheet.absoluteFillObject,
    marginTop: 2,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
});
