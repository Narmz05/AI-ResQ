import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Typography } from '../constants/typography';
import { Colors } from '../constants/colors';

interface Props {
  icon: string;
  label: string;
  value: string;
  onPress?: () => void;
  greenBadge?: boolean;
}

export const StatCard = ({ icon, label, value, onPress, greenBadge = false }: Props) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
        {greenBadge && <View style={styles.badge} />}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 16,
    flex: 1,
  },
  icon: {
    fontSize: 20,
    marginBottom: 12,
  },
  label: {
    ...Typography.body,
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 6,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    ...Typography.bodyMedium,
    fontSize: 13,
    color: '#fff',
  },
  badge: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.green,
    shadowColor: Colors.green,
    shadowOpacity: 0.8,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 6,
    elevation: 3,
  }
});
