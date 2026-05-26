import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';

type Props = {
  onBack: () => void;
  title: string;
  step?: string;
};

export function TopNav({ onBack, title, step }: Props) {
  return (
    <View style={styles.row}>
      <TouchableOpacity onPress={onBack} hitSlop={12}>
        <Text style={styles.back}>←</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{title}</Text>
      {step ? <Text style={styles.badge}>{step}</Text> : <View style={{ width: 56 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  back: { ...Typography.sectionBold, fontSize: 22, color: '#fff', width: 40 },
  title: { ...Typography.sectionBold, fontSize: 16, color: '#fff', flex: 1, textAlign: 'center' },
  badge: {
    ...Typography.bodyMedium,
    fontSize: 11,
    color: Colors.red,
    backgroundColor: 'rgba(232,28,28,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
