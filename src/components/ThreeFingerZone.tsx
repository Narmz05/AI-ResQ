import React from 'react';
import { View } from 'react-native';
import { LongPressGestureHandler, State } from 'react-native-gesture-handler';
import { useSettingsStore, useSosStore } from '../stores';

type Props = { children: React.ReactNode };

export default function ThreeFingerZone({ children }: Props) {
  const open = useSosStore(s => s.openModal);
  const enabled = useSettingsStore(s => s.fingerHoldEnabled);

  const onHandlerStateChange = (event: any) => {
    if (enabled && event.nativeEvent.state === State.ACTIVE) {
      open();
    }
  };

  return (
    <LongPressGestureHandler
      onHandlerStateChange={onHandlerStateChange}
      enabled={enabled}
      minDurationMs={1500}
      numberOfPointers={3}
    >
      <View style={{ flex: 1 }}>
        {children}
      </View>
    </LongPressGestureHandler>
  );
}
