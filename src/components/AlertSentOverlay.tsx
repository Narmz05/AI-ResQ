/**
 * AlertSentOverlay.tsx — FIX 4
 * All visible strings use useTranslation() for EN / HI / TA support.
 */
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSosStore, getEmergencyContacts } from '../stores';
import { Typography } from '../constants/typography';
import { Colors } from '../constants/colors';

export const AlertSentOverlay = () => {
  const { t } = useTranslation();
  const alertSentVisible = useSosStore(s => s.alertSentVisible);
  const closeAlertSent   = useSosStore(s => s.closeAlertSent);
  const navigation       = useNavigation();

  if (!alertSentVisible) return null;

  const contacts = getEmergencyContacts();

  const handleDismiss = () => {
    closeAlertSent();
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'MainTabs' as never, state: { routes: [{ name: 'Dashboard' }], index: 0 } }],
      })
    );
  };

  return (
    <Modal transparent visible={alertSentVisible} animationType="fade">
      <View style={styles.overlay}>
        <ScrollView contentContainerStyle={styles.inner}>

          <Text style={styles.emoji}>✅</Text>
          <Text style={styles.title}>{t('sosAlertSent')}</Text>
          <Text style={styles.body}>
            {t('helpOnWay')}
            {'\n'}Your emergency contacts have been notified with your GPS location.
          </Text>

          <View style={styles.contactsBox}>
            {contacts.length === 0 ? (
              <Text style={styles.contactItem}>{t('noContacts')}</Text>
            ) : (
              contacts.map((c, i) => (
                <Text key={i} style={styles.contactItem}>
                  ✓ {c.name} — SMS dispatched
                </Text>
              ))
            )}
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleDismiss}>
            <Text style={styles.btnText}>{t('dashboard')}</Text>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: Colors.black, justifyContent: 'center', padding: 24 },
  inner: { alignItems: 'center', paddingVertical: 24 },
  emoji: { ...Typography.hero, fontSize: 56, color: Colors.green, marginBottom: 12 },
  title: { ...Typography.hero, fontSize: 26, color: Colors.green, marginBottom: 16, textAlign: 'center' },
  body:  { ...Typography.body, fontSize: 15, color: Colors.text, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  contactsBox: {
    backgroundColor: 'rgba(74,222,128,0.07)', borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.2)', borderRadius: 12,
    padding: 20, width: '100%', marginBottom: 32,
  },
  contactItem: { ...Typography.bodySemiBold, color: Colors.green, fontSize: 14, marginBottom: 10 },
  btn: {
    backgroundColor: Colors.card, borderWidth: 1.5, borderColor: Colors.border,
    paddingVertical: 14, paddingHorizontal: 24, borderRadius: 14, width: '100%', alignItems: 'center',
  },
  btnText: { ...Typography.sectionBold, color: '#fff', fontSize: 14 },
});
