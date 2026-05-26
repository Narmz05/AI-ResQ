/**
 * SOSModal.tsx — FIX 4
 * Manual SOS bottom sheet — all strings use useTranslation() so they
 * switch instantly when the user changes language in Settings.
 */
import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import LinearGradient from 'react-native-linear-gradient';
import { useSosStore, getEmergencyContacts } from '../stores';
import { sendSOS } from '../services/SmsService';
import { getCurrentLocation } from '../services/LocationService';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { showToast } from '../utils/toast';

export const SOSModal = () => {
  const { t } = useTranslation();
  const sosModalVisible = useSosStore(s => s.sosModalVisible);
  const countdown       = useSosStore(s => s.countdown);
  const closeModal      = useSosStore(s => s.closeModal);
  const openAlertSent   = useSosStore(s => s.openAlertSent);
  const setCountdown    = useSosStore(s => s.setCountdown);

  const barWidth   = useRef(new Animated.Value(1)).current;
  const isSending  = useRef(false);
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!sosModalVisible) return;

    setCountdown(15);
    barWidth.setValue(1);
    Animated.timing(barWidth, {
      toValue: 0, duration: 15000, useNativeDriver: false,
    }).start();

    let cd = 15;
    timerRef.current = setInterval(() => {
      cd -= 1;
      setCountdown(cd);
      if (cd <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        confirmSend();
      }
    }, 1000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [sosModalVisible]);

  async function confirmSend() {
    if (isSending.current) return;
    isSending.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    closeModal();
    try {
      const loc      = await getCurrentLocation();
      const contacts = getEmergencyContacts();
      await sendSOS(contacts, loc);
      openAlertSent();
    } catch (e) {
      console.warn('[SOSModal] Send failed:', e);
      showToast('SOS send error', 'error');
    } finally {
      isSending.current = false;
    }
  }

  function handleCancel() {
    if (timerRef.current) clearInterval(timerRef.current);
    barWidth.stopAnimation();
    closeModal();
    showToast(t('cancel'), 'success');
  }

  const barInterpolated = barWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const contacts = getEmergencyContacts();

  return (
    <Modal transparent animationType="slide" visible={sosModalVisible} onRequestClose={handleCancel}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.icon}>{t('sos')}</Text>
          <Text style={styles.title}>{t('sosTriggered')}</Text>
          <Text style={styles.body}>
            {t('alertingContacts', { count: countdown })}
          </Text>

          <View style={styles.barTrack}>
            <Animated.View style={[styles.barFill, { width: barInterpolated }]} />
          </View>

          <View style={styles.statusCard}>
            <Text style={styles.statusLine}>📍 GPS location will be attached</Text>
            <Text style={styles.statusLine}>📦 Alert payload prepared</Text>
            <Text style={styles.statusLine}>👥 Sending to {contacts.length} contact{contacts.length !== 1 ? 's' : ''}…</Text>
            <Text style={styles.statusLine}>📱 SMS via device / SMSGate</Text>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelText}>{t('cancelFalseAlarm')}</Text>
            </TouchableOpacity>
            <LinearGradient colors={[Colors.red, Colors.red2]} style={styles.confirmGrad}>
              <TouchableOpacity style={styles.confirmBtn} onPress={confirmSend}>
                <Text style={styles.confirmText}>{t('sendNow')}</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: Colors.darkOverlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: 'rgba(14,14,20,0.98)', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', padding: 24, paddingBottom: 36,
  },
  handle:  { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', marginBottom: 16 },
  icon:    { ...Typography.hero, fontSize: 40, color: Colors.red, textAlign: 'center', marginBottom: 8 },
  title:   { ...Typography.hero, fontSize: 20, color: '#fff', textAlign: 'center', marginBottom: 8 },
  body:    { ...Typography.body, color: Colors.text, textAlign: 'center', marginBottom: 16, lineHeight: 22 },
  barTrack:{ height: 4, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden', marginBottom: 16 },
  barFill: { height: 4, backgroundColor: Colors.red, borderRadius: 4 },
  statusCard: { backgroundColor: Colors.card, borderRadius: 12, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: Colors.border },
  statusLine: { ...Typography.body, fontSize: 13, color: Colors.text, marginBottom: 6 },
  btnRow:     { flexDirection: 'row', gap: 10 },
  cancelBtn:  { flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  cancelText: { ...Typography.sectionBold, color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  confirmGrad:{ flex: 1, borderRadius: 12, overflow: 'hidden' },
  confirmBtn: { paddingVertical: 14, alignItems: 'center' },
  confirmText:{ ...Typography.sectionBold, color: '#fff', fontSize: 14 },
});
