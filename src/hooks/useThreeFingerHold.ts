import { useRef } from 'react';
import { PanResponder, PanResponderInstance, Vibration } from 'react-native';
import { useSettingsStore, useSosStore } from '../stores';
import { showToast } from '../utils/toast';

export const useThreeFingerHold = () => {
  const fingerEnabled = useSettingsStore(s => s.fingerHoldEnabled);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetTimer = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };

  const panResponder: PanResponderInstance = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => fingerEnabled,
      onMoveShouldSetPanResponder: () => false,
      onPanResponderGrant: (e, gestureState) => {
        if (!fingerEnabled) return;
        if (gestureState.numberActiveTouches === 3) {
          Vibration.vibrate(100); // Initial feedback
          showToast('Hold for 1.5s to trigger SOS', 'info');
          holdTimer.current = setTimeout(() => {
            Vibration.vibrate([0, 200, 100, 300]); // Strong feedback on trigger
            useSosStore.getState().openModal();
          }, 1500);
        }
      },
      onPanResponderMove: (e, gestureState) => {
        if (gestureState.numberActiveTouches !== 3) {
          if (holdTimer.current) {
            showToast('Hold cancelled - 3 fingers required', 'error');
            resetTimer();
          }
        } else if (!holdTimer.current && fingerEnabled) {
          Vibration.vibrate(100);
          showToast('Hold... 1.5s until SOS', 'info');
          holdTimer.current = setTimeout(() => {
            Vibration.vibrate([0, 200, 100, 300]);
            useSosStore.getState().openModal();
          }, 1500);
        }
      },
      onPanResponderRelease: () => {
        resetTimer();
      },
      onPanResponderTerminate: () => {
        resetTimer();
      },
    })
  ).current;

  return panResponder;
};
