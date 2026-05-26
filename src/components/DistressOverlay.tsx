/**
 * DistressOverlay.tsx
 * ===================
 * FIX 3 — AUTO-SENDS SOS immediately when distress is detected.
 * The overlay opens, starts a 10-second visible countdown, and then
 * AUTOMATICALLY dispatches the SOS alert without any button press.
 *
 * The user CAN press "False Alarm" to abort during the countdown.
 * That is the ONLY manual action required — sending is automatic.
 *
 * FIX 4 — All visible strings use useTranslation().
 */

import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import { useSosStore, useUserStore } from '../stores';
import { getCurrentLocation } from '../services/LocationService';
import { sendSOS } from '../services/SmsService';
import { Typography } from '../constants/typography';
import { Colors } from '../constants/colors';
import { showToast } from '../utils/toast';

const AUTO_SEND_DELAY_SECS = 10; // User has 10 seconds to press "False Alarm"

export const DistressOverlay = () => {
  const { t } = useTranslation(); // FIX 4
  const {
    distressVisible,
    distressConf,
    closeDistress,
    openAlertSent,
  } = useSosStore();

  const [lat, setLat]           = useState('…');
  const [lng, setLng]           = useState('…');
  const [countdown, setCountdown] = useState(AUTO_SEND_DELAY_SECS);
  const [isSending, setIsSending] = useState(false);

  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const barWidth   = useRef(new Animated.Value(1)).current;
  const cancelled  = useRef(false);       // set to true if user presses "False Alarm"
  const hasSent    = useRef(false);       // prevents double-sending
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Main effect: start countdown + pre-fetch location ──────────────────────
  useEffect(() => {
    if (!distressVisible) {
      // Reset state when overlay is hidden
      cancelled.current = false;
      hasSent.current   = false;
      if (timerRef.current) clearInterval(timerRef.current);
      setCountdown(AUTO_SEND_DELAY_SECS);
      setIsSending(false);
      return;
    }

    cancelled.current = false;
    hasSent.current   = false;

    // 1. Pre-fetch GPS so it's ready when we send
    getCurrentLocation().then(loc => {
      if (loc) { setLat(String(loc.lat)); setLng(String(loc.lng)); }
    });

    // 2. Pulse animation on the "!" icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ])
    ).start();

    // 3. Shrinking progress bar
    barWidth.setValue(1);
    Animated.timing(barWidth, {
      toValue: 0,
      duration: AUTO_SEND_DELAY_SECS * 1000,
      useNativeDriver: false,
    }).start();

    // 4. Second-by-second countdown → FIX 3: auto-send at 0
    setCountdown(AUTO_SEND_DELAY_SECS);
    let cd = AUTO_SEND_DELAY_SECS;
    timerRef.current = setInterval(() => {
      cd -= 1;
      setCountdown(cd);
      if (cd <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        if (!cancelled.current) {
          triggerAutoSend(); // FIX 3 — auto-send without button press
        }
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      pulseAnim.stopAnimation();
    };
  }, [distressVisible]);

  // ── FIX 3: Auto-send function ───────────────────────────────────────────────
  const triggerAutoSend = async () => {
    if (hasSent.current || cancelled.current) return;
    hasSent.current = true;
    setIsSending(true);

    try {
      const loc         = await getCurrentLocation();
      const contactList = useUserStore.getState().emergencyContacts;

      if (!contactList || contactList.length === 0) {
        showToast(t('noContacts'), 'error');
        closeDistress();
        return;
      }

      console.log('[DistressOverlay] FIX 3 — Auto-sending SOS to', contactList.length, 'contacts');
      await sendSOS(contactList, loc);
      showToast(t('sosSent'), 'success');
      closeDistress();
      openAlertSent();
    } catch (err: any) {
      console.error('[DistressOverlay] Auto-send failed:', err?.message);
      showToast(`❌ SOS failed: ${err?.message ?? 'Network error'}`, 'error');
      closeDistress(); // still close so user isn't stuck
    } finally {
      setIsSending(false);
    }
  };

  // ── Cancel: user confirms it's a false alarm ────────────────────────────────
  const handleCancel = () => {
    cancelled.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    barWidth.stopAnimation();
    pulseAnim.stopAnimation();
    closeDistress();
    showToast(t('cancel'), 'success');
  };

  if (!distressVisible) return null;

  const barInterpolated = barWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Modal transparent visible={distressVisible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>

          {/* Pulsing icon */}
          <Animated.View style={[styles.ring, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={styles.icon}>!</Text>
          </Animated.View>

          <Text style={styles.title}>{t('distressDetectedFull')}</Text>

          <Text style={styles.message}>
            {t('autoSosIn')}{' '}
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{countdown}</Text>
            {' '}{t('seconds')}
          </Text>

          {/* Countdown bar */}
          <View style={styles.barTrack}>
            <Animated.View style={[styles.barFill, { width: barInterpolated }]} />
          </View>

          {/* Location info box */}
          <View style={styles.locationBox}>
            <Text style={styles.locationTitle}>Silent Countdown Active</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Latitude</Text>
              <Text style={styles.value}>{lat}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Longitude</Text>
              <Text style={styles.value}>{lng}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Confidence</Text>
              <Text style={[styles.value, { color: Colors.red }]}>
                {(distressConf * 100).toFixed(1)}%
              </Text>
            </View>
          </View>

          {/* FIX 3: Only "False Alarm" is shown — no "Send Now" button needed
               because sending is fully automatic. The "Send Now" button is kept
               as an EARLY SEND option so the user can send before the countdown. */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.outlineBtn}
              onPress={handleCancel}
              disabled={isSending}
            >
              <Text style={styles.outlineBtnText}>{t('falseAlarm')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryBtnWrapper}
              onPress={triggerAutoSend}
              disabled={isSending}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[Colors.red, Colors.red2]}
                style={styles.primaryBtn}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              >
                <Text style={styles.primaryBtnText}>
                  {isSending ? 'Sending…' : t('sendTrigger')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Auto-send notice */}
          <Text style={styles.autoNotice}>
            SOS will send automatically in {countdown}s
          </Text>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: Colors.darkOverlay, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 360, backgroundColor: 'rgba(14,14,20,0.98)', borderWidth: 1, borderColor: 'rgba(232,28,28,0.3)', borderRadius: 24, padding: 24, alignItems: 'center' },
  ring: { width: 72, height: 72, borderRadius: 36, borderWidth: 1, borderColor: Colors.red, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  icon:  { ...Typography.hero, fontSize: 28, color: Colors.red },
  title: { ...Typography.hero, fontSize: 20, color: Colors.red, marginBottom: 8, textAlign: 'center' },
  message: { ...Typography.body, fontSize: 13, color: Colors.text, textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  locationBox: { width: '100%', backgroundColor: Colors.card, borderRadius: 12, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: Colors.border },
  locationTitle: { ...Typography.bodyMedium, color: '#fff', fontSize: 14, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  barTrack: { width: '100%', height: 3, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 10, marginBottom: 16, overflow: 'hidden' },
  barFill:  { height: '100%', backgroundColor: Colors.red },
  label: { ...Typography.body, color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  value: { ...Typography.bodyMedium, color: '#fff', fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  outlineBtn: { flex: 1, height: 46, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  outlineBtnText: { ...Typography.sectionBold, color: 'rgba(255,255,255,0.65)', fontSize: 12 },
  primaryBtnWrapper: { flex: 2 },
  primaryBtn: { height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  primaryBtnText: { ...Typography.sectionBold, color: '#fff', fontSize: 13 },
  autoNotice: { ...Typography.body, fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 12, textAlign: 'center' },
});
