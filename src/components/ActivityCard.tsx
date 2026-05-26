import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ToggleSwitch } from './ToggleSwitch';
import { Typography } from '../constants/typography';
import { Colors } from '../constants/colors';

interface Props {
  icon: string;
  title: string;
  subtitle: string;
  toggleValue?: boolean;
  onToggle?: (val: boolean) => void;
  showToggle?: boolean;
}

export const ActivityCard = ({ icon, title, subtitle, toggleValue = false, onToggle, showToggle = true }: Props) => {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {showToggle && onToggle && (
        <View style={styles.toggleWrapper}>
          <ToggleSwitch value={toggleValue} onValueChange={onToggle} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(232,28,28,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(232,28,28,0.18)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
  },
  icon: {
    fontSize: 18,
  },
  content: {
    flex: 1,
  },
  title: {
    ...Typography.bodyMedium,
    color: Colors.white,
    fontSize: 14,
    marginBottom: 2,
  },
  subtitle: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
  toggleWrapper: {
    paddingLeft: 10,
  }
});
