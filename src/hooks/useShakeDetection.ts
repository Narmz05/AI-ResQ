import { useEffect, useRef } from 'react';
import { Vibration } from 'react-native';
import { accelerometer, setUpdateIntervalForType, SensorTypes } from 'react-native-sensors';
import { useSettingsStore, useSosStore } from '../stores';
import { showToast } from '../utils/toast';
import { SHAKE_CFG } from '../constants/shakeCfg';

export const useShakeDetection = () => {
  const shakeEnabled = useSettingsStore(s => s.shakeEnabled);

  const shakeCount = useRef(0);
  const lastShakeTime = useRef(0);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isCooldown = useRef(false);

  useEffect(() => {
    if (!shakeEnabled) return;

    setUpdateIntervalForType(SensorTypes.accelerometer, 100);

    const subscription = accelerometer.subscribe(({ x, y, z }) => {
      if (isCooldown.current) return;

      const total = Math.sqrt(x * x + y * y + z * z);

      if (total >= SHAKE_CFG.threshold) {
        const now = Date.now();
        if (now - lastShakeTime.current > SHAKE_CFG.minInterval) {
          lastShakeTime.current = now;
          shakeCount.current += 1;

          if (shakeCount.current >= SHAKE_CFG.requiredShakes) {
            // Strong double-pulse vibration on trigger
            Vibration.vibrate([0, 200, 100, 300]);
            showToast('SHAKE SOS TRIGGERED!', 'error');
            useSosStore.getState().openModal();
            isCooldown.current = true;
            shakeCount.current = 0;
            if (resetTimer.current) clearTimeout(resetTimer.current);
            cooldownTimer.current = setTimeout(() => {
              isCooldown.current = false;
            }, SHAKE_CFG.cooldown);
          } else {
            // Short buzz on partial count
            Vibration.vibrate(100);
            showToast(`Shake ${shakeCount.current}/${SHAKE_CFG.requiredShakes} detected`, 'success');
            if (resetTimer.current) clearTimeout(resetTimer.current);
            resetTimer.current = setTimeout(() => {
              shakeCount.current = 0;
            }, SHAKE_CFG.resetAfter);
          }
        }
      }
    });

    return () => {
      subscription.unsubscribe();
      if (resetTimer.current) clearTimeout(resetTimer.current);
      if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    };
  }, [shakeEnabled]);
};
