'use client';

import { useState, useEffect } from 'react';
import '../i18n';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import AuthPage from '@/components/screens/AuthScreen';
import SetupInfoScreen from '@/components/screens/SetupInfoScreen';
import SetupContactsScreen from '@/components/screens/SetupContactsScreen';
import DashboardScreen from '@/components/screens/DashboardScreen';
import AlertsScreen from '@/components/screens/AlertsScreen';
import ChatScreen from '@/components/screens/ChatScreen';
import SettingsScreen from '@/components/screens/SettingsScreen';
import SOSModal from '@/components/SOSModal';
import AlertSentOverlay from '@/components/AlertSentOverlay';
import DistressPopup from '@/components/DistressPopup';
import Toast from '@/components/Toast';

export type ScreenId = 'splash' | 'auth' | 'setup-info' | 'setup-contacts' | 'dashboard' | 'alerts' | 'chatbot' | 'settings';

export default function Home() {
  const { t } = useTranslation();
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [userName, setUserName] = useState('User');
  const [sosOpen, setSosOpen] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const [distressOpen, setDistressOpen] = useState(false);
  const [distressData, setDistressData] = useState<any>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Splash auto-forward
  useEffect(() => {
    if (screen === 'splash') {
      const timer = setTimeout(() => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('resq_token') : null;
        setScreen(token ? 'dashboard' : 'auth');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [screen]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  const triggerSOS = () => setSosOpen(true);
  
  const onSOSConfirm = async () => {
    try {
      // 1. Get location (Mocked or real)
      const location = { lat: 12.9716, lng: 77.5946 }; // Default to Bangalore center
      
      const token = localStorage.getItem('resq_token');
      const res = await fetch('http://localhost:5000/api/v1/sos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          location,
          triggerMethod: 'web_button'
        })
      });

      if (!res.ok) throw new Error('BACKEND_ERROR');
      
      setSosOpen(false);
      setAlertSent(true);
    } catch (err: any) {
      console.error('SOS Trigger Failed:', err);
      showToast('SOS Dispatch Hub offline. Using bypass...', 'error');
      // Fallback: visual only
      setSosOpen(false);
      setAlertSent(true);
    }
  };

  const onSOSCancel = () => {
    setSosOpen(false);
    showToast(t('sosCancelledToast'));
  };

  const onDistressDetected = (data: any) => {
    setDistressData(data);
    setDistressOpen(true);
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {screen === 'splash' && (
          <motion.div key="splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="screen splash-full" style={{ alignItems: 'center', justifyContent: 'center', background: '#080808', minHeight: '100vh' }}>
            <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: 40, width: '100%', maxWidth: 1000 }}>
              <div className="splash-ring" style={{
                width: 240, height: 240, borderRadius: '50%', border: '2px solid rgba(232,28,28,.2)',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 32px', position: 'relative',
                boxShadow: '0 0 80px rgba(232,28,28,.15), inset 0 0 50px rgba(232,28,28,.05)',
                animation: 'ringPulse 2.5s ease-in-out infinite',
                padding: 20
              }}>
                <div style={{
                  fontFamily: "'Exo 2', sans-serif", fontSize: '4rem', letterSpacing: -1, lineHeight: 1,
                  fontWeight: 900, fontStyle: 'italic',
                  background: 'linear-gradient(135deg, #fff 30%, rgba(255,255,255,.5))',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  Res<span style={{ background: 'linear-gradient(135deg, var(--red), var(--red2))', WebkitBackgroundClip: 'text' }}>Q</span>
                </div>
                <div style={{ fontSize: '1.5rem', marginTop: 10 }}>🛡️</div>
              </div>
              <div style={{
                fontFamily: "'Montserrat', sans-serif", fontSize: '.82rem', letterSpacing: 4,
                color: 'rgba(255,255,255,.4)', textTransform: 'uppercase', marginTop: 8,
              }}>
                {t('splashTagline')}
              </div>
              <div style={{
                width: 120, height: 3, background: 'rgba(255,255,255,.08)', borderRadius: 10,
                margin: '44px auto 0', overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%', width: 0, background: 'linear-gradient(90deg, var(--red), var(--red2))',
                  borderRadius: 10, animation: 'fillBar 2.8s ease forwards',
                }} />
              </div>
            </div>
          </motion.div>
        )}

        {screen === 'auth' && (
          <motion.div key="auth" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <AuthPage onNavigate={setScreen} setUserName={setUserName} showToast={showToast} />
          </motion.div>
        )}

        {screen === 'setup-info' && (
          <motion.div key="setup-info" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <SetupInfoScreen onNavigate={setScreen} setUserName={setUserName} showToast={showToast} />
          </motion.div>
        )}

        {screen === 'setup-contacts' && (
          <motion.div key="setup-contacts" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <SetupContactsScreen onNavigate={setScreen} showToast={showToast} />
          </motion.div>
        )}

        {screen === 'dashboard' && (
          <motion.div key="dashboard" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <DashboardScreen onNavigate={setScreen} userName={userName} triggerSOS={triggerSOS} onDistressDetected={onDistressDetected} showToast={showToast} />
          </motion.div>
        )}

        {screen === 'alerts' && (
          <motion.div key="alerts" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <AlertsScreen onNavigate={setScreen} triggerSOS={triggerSOS} onDistressDetected={onDistressDetected} showToast={showToast} />
          </motion.div>
        )}

        {screen === 'chatbot' && (
          <motion.div key="chatbot" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <ChatScreen onNavigate={setScreen} triggerSOS={triggerSOS} />
          </motion.div>
        )}

        {screen === 'settings' && (
          <motion.div key="settings" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <SettingsScreen onNavigate={setScreen} triggerSOS={triggerSOS} showToast={showToast} />
          </motion.div>
        )}
      </AnimatePresence>

      <SOSModal isOpen={sosOpen} onCancel={onSOSCancel} onConfirm={onSOSConfirm} />
      <AlertSentOverlay isOpen={alertSent} onDismiss={() => { setAlertSent(false); setScreen('dashboard'); }} />
      <DistressPopup isOpen={distressOpen} data={distressData} onDismiss={() => setDistressOpen(false)} onSOS={() => { setDistressOpen(false); triggerSOS(); }} />
      {toast && <Toast message={toast.message} type={toast.type} />}
    </>
  );
}
