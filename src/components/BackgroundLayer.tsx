import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop, Pattern, Line } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export const BackgroundLayer = ({ children }: { children?: React.ReactNode }) => {
  return (
    <View style={styles.container}>
      {/* 3. Base linear-gradient */}
      <LinearGradient colors={['#3D0000', '#000000']} style={StyleSheet.absoluteFillObject} />
      
      {/* 1, 2, 4. Radial gradients and scanlines via SVG */}
      <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
        <Svg width={width} height={height}>
          <Defs>
            <RadialGradient id="topRight" cx="100%" cy="0%" r="90%" rx="90%" ry="70%">
              <Stop offset="0" stopColor="#8B0000" stopOpacity="0.6" />
              <Stop offset="0.6" stopColor="#3D0000" stopOpacity="0.2" />
              <Stop offset="1" stopColor="#000000" stopOpacity="0" />
            </RadialGradient>
            
            <RadialGradient id="bottomLeft" cx="0%" cy="100%" r="60%" rx="50%" ry="60%">
              <Stop offset="0" stopColor="#8B0000" stopOpacity="0.4" />
              <Stop offset="1" stopColor="#000000" stopOpacity="0" />
            </RadialGradient>

            <Pattern id="scanline" patternUnits="userSpaceOnUse" width="100%" height="40">
              <Line x1="0" y1="0" x2="100%" y2="0" stroke="rgba(255,255,255,0.01)" strokeWidth="1" />
            </Pattern>
          </Defs>
          
          <Rect width="100%" height="100%" fill="url(#topRight)" />
          <Rect width="100%" height="100%" fill="url(#bottomLeft)" />
          <Rect width="100%" height="100%" fill="url(#scanline)" />
        </Svg>
      </View>
      
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
});
