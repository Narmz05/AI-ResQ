'use client';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';
import BottomNav from '@/components/BottomNav';

interface Props {
  onNavigate: (screen: ScreenId) => void;
  triggerSOS: () => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function SettingsScreen({ onNavigate, triggerSOS, showToast }: Props) {
  const { t, i18n } = useTranslation();

  const changeLanguage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    i18n.changeLanguage(e.target.value);
    showToast(`🌍 Language changed to ${e.target.options[e.target.selectedIndex].text}`);
  };

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <div className="bg-layer" />
      <div className="top-nav">
        <div className="back-btn" onClick={() => onNavigate('dashboard')}>←</div>
        <span className="nav-title">{t('settings')}</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0 100px', position: 'relative', zIndex: 2 }}>
        <div className="settings-section" style={{ marginBottom: 14 }}>
          <div className="settings-label">{t('settingsAiDetection')}</div>
          <div className="settings-group">
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(232,28,28,.1)' }}>🎙️</div>
              <div className="settings-text"><div className="settings-name">{t('audioMonitoring')}</div><div className="settings-desc">{t('audioMonitoringDesc')}</div></div>
              <button className="toggle on" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} />
            </div>
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(232,28,28,.1)' }}>🧠</div>
              <div className="settings-text"><div className="settings-name">{t('confidenceThreshold')}</div><div className="settings-desc">{t('confidenceThresholdDesc')}</div></div>
              <div className="settings-right">›</div>
            </div>
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(251,191,36,.1)' }}>⏱️</div>
              <div className="settings-text"><div className="settings-name">{t('cancelWindowSetting')}</div><div className="settings-desc">{t('cancelWindowDesc')}</div></div>
              <div className="settings-right">›</div>
            </div>
          </div>
        </div>

        <div className="settings-section" style={{ marginBottom: 14 }}>
          <div className="settings-label">{t('privacy')}</div>
          <div className="settings-group">
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(74,222,128,.1)' }}>🔒</div>
              <div className="settings-text"><div className="settings-name">{t('saveAudioSnippets')}</div><div className="settings-desc">{t('saveAudioDesc')}</div></div>
              <button className="toggle" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} />
            </div>
            <div className="settings-row" onClick={() => showToast('🗑 Alert history deleted')}>
              <div className="settings-icon" style={{ background: 'rgba(74,222,128,.1)' }}>🗑️</div>
              <div className="settings-text"><div className="settings-name">{t('deleteAlertHistory')}</div><div className="settings-desc">{t('deleteAlertDesc')}</div></div>
              <div className="settings-right" style={{ color: 'var(--red)' }}>›</div>
            </div>
          </div>
        </div>

        <div className="settings-section" style={{ marginBottom: 14 }}>
          <div className="settings-label">{t('emergency')}</div>
          <div className="settings-group">
            <div className="settings-row" onClick={() => onNavigate('alerts')}>
              <div className="settings-icon" style={{ background: 'rgba(232,28,28,.1)' }}>👥</div>
              <div className="settings-text"><div className="settings-name">{t('emergencyContactsSetting')}</div><div className="settings-desc">{t('emergencyContactsDesc')}</div></div>
              <div className="settings-right">›</div>
            </div>
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(232,28,28,.1)' }}>👆</div>
              <div className="settings-text"><div className="settings-name">{t('threeFingerSosSetting')}</div><div className="settings-desc">{t('threeFingerSosSettingDesc')}</div></div>
              <button className="toggle on" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} />
            </div>
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(232,28,28,.1)' }}>📳</div>
              <div className="settings-text"><div className="settings-name">{t('shakeToSosSetting')}</div><div className="settings-desc">{t('shakeToSosSettingDesc')}</div></div>
              <button className="toggle on" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} />
            </div>
          </div>
        </div>

        <div className="settings-section" style={{ marginBottom: 14 }}>
          <div className="settings-label">{t('settingsLanguage')}</div>
          <div className="settings-group">
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(64,196,255,.1)' }}>🌐</div>
              <div className="settings-text">
                <div className="settings-name">{t('settingsLanguage')}</div>
                <div className="settings-desc">{t('settingsLanguageDesc')}</div>
              </div>
              <select
                value={i18n.language}
                onChange={changeLanguage}
                style={{
                  background: 'rgba(255,255,255,.06)',
                  border: '1px solid rgba(255,255,255,.1)',
                  borderRadius: 10,
                  color: '#fff',
                  padding: '8px 14px',
                  fontSize: '.85rem',
                  fontFamily: "'Inter', sans-serif",
                  outline: 'none',
                  cursor: 'pointer',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 10px center',
                  paddingRight: 32,
                  minWidth: 120,
                }}
              >
                <option value="en" style={{ background: '#1a1a1a' }}>English</option>
                <option value="ta" style={{ background: '#1a1a1a' }}>தமிழ் (Tamil)</option>
                <option value="hi" style={{ background: '#1a1a1a' }}>हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-label">{t('account')}</div>
          <div className="settings-group">
            <div className="settings-row">
              <div className="settings-icon" style={{ background: 'rgba(64,196,255,.1)' }}>👤</div>
              <div className="settings-text"><div className="settings-name">{t('profile')}</div></div>
              <div className="settings-right">›</div>
            </div>
            <div className="settings-row" onClick={() => { showToast('👋 Signed out'); setTimeout(() => onNavigate('splash'), 800); }}>
              <div className="settings-icon" style={{ background: 'rgba(232,28,28,.1)' }}>🚪</div>
              <div className="settings-text"><div className="settings-name" style={{ color: 'var(--red)' }}>{t('signOut')}</div></div>
              <div className="settings-right">›</div>
            </div>
          </div>
        </div>
      </div>

      <BottomNav active="settings" onNavigate={onNavigate} triggerSOS={triggerSOS} />
    </div>
  );
}
