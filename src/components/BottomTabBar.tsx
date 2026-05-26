import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSosStore } from '../stores';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';

export default function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const openSOS = useSosStore(s => s.openModal);

  const tabs: ({ key: string; label: string; icon: string } | null)[] = [
    { key: 'Dashboard', label: 'Home', icon: '\u{1F3E0}' },
    { key: 'Alerts', label: 'Alerts', icon: '\u{1F514}' },
    null,
    { key: 'Chat', label: 'Chat', icon: '\u{1F4AC}' },
    { key: 'Settings', label: 'Settings', icon: '\u{2699}\u{FE0F}' },
  ];

  return (
    <View style={s.bar}>
      {tabs.map(tab => {
        if (!tab) {
          return (
            <TouchableOpacity key="sos" style={s.sosWrap} onPress={openSOS} activeOpacity={0.85}>
              <LinearGradient
                colors={[Colors.red2, Colors.redDark]}
                style={s.sosCircle}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
              >
                <Text style={s.sosText}>SOS</Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        }
        const route = state.routes.find(r => r.name === tab.key);
        const index = route ? state.routes.indexOf(route) : -1;
        const focused = state.index === index;
        return (
          <TouchableOpacity
            key={tab.key}
            style={s.tabItem}
            onPress={() => navigation.navigate(tab.key)}
            activeOpacity={0.7}
          >
            <Text style={[s.tabIcon, focused && s.tabIconActive]}>{tab.icon}</Text>
            <Text style={[s.tabLabel, focused && s.tabLabelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(8,8,8,0.97)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingBottom: 16,
    paddingTop: 10,
    paddingHorizontal: 8,
    height: 72,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabIcon: { fontSize: 20, color: 'rgba(255,255,255,0.35)' },
  tabIconActive: { color: Colors.white },
  tabLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.35)',
    marginTop: 3,
    ...Typography.body,
  },
  tabLabelActive: { color: Colors.white },
  sosWrap: { flex: 1, alignItems: 'center', marginTop: -20 },
  sosCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.red,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 12,
  },
  sosText: {
    ...Typography.hero,
    fontSize: 14,
    color: Colors.white,
    letterSpacing: 1,
  },
});
