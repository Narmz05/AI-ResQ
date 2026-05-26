'use client';
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';
import BottomNav from '@/components/BottomNav';

interface Props {
  onNavigate: (screen: ScreenId) => void;
  userName: string;
  triggerSOS: () => void;
  onDistressDetected: (data: any) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function DashboardScreen({ onNavigate, userName, triggerSOS, onDistressDetected, showToast }: Props) {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [detectionResult, setDetectionResult] = useState<{ type: string; confidence: number } | null>(null);
  const [listenCount, setListenCount] = useState(0);
  const [aiConf, setAiConf] = useState(0.04);

  // AI confidence simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setAiConf(parseFloat((Math.random() * 0.07 + 0.01).toFixed(2)));
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  // AI Listening toggle
  const toggleListening = useCallback(async () => {
    if (isListening) {
      setIsListening(false);
      const isDistress = Math.random() < 0.2;
      const confidence = isDistress ? 0.75 + Math.random() * 0.2 : 0.02 + Math.random() * 0.08;
      const result = { type: isDistress ? 'distress' : 'safe', confidence: parseFloat(confidence.toFixed(2)) };
      setDetectionResult(result);
      if (isDistress) {
        onDistressDetected({ lat: '12.9716', lng: '77.5946', confidence: result.confidence });
      }
    } else {
      setIsListening(true);
      setDetectionResult(null);
      setTimeout(() => {
        setIsListening(false);
        const currentAttempt = listenCount + 1;
        const isDistress = currentAttempt % 3 === 0;
        
        const confidence = isDistress ? 0.95 : 0.04;
        const result = { type: isDistress ? 'distress' : 'safe', confidence };
        setDetectionResult(result);
        setListenCount(prev => prev + 1);
        
        if (isDistress) {
          onDistressDetected({ lat: '12.9716', lng: '77.5946', confidence: result.confidence });
          showToast(t('distressDetected'), 'error');
        } else {
          showToast(`✅ ${t('environmentSafe')} (${currentAttempt}/2)`, 'success');
        }
      }, 5000);
    }
  }, [isListening, onDistressDetected]);

  const greetingTime = () => {
    const h = new Date().getHours();
    if (h < 12) return t('greeting_morning');
    if (h < 17) return t('greeting_afternoon');
    return t('greeting_evening');
  };

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <div className="bg-layer" />

      {/* Header */}
      <div className="dash-header">
        <div>
          <div className="dash-logo">Res<span>Q</span></div>
          <div className="dash-greeting">{greetingTime()}</div>
          <div className="dash-name">{userName} 👋</div>
        </div>
        <div className="notif-btn" onClick={() => onNavigate('alerts')}>🔔<div className="notif-dot" /></div>
      </div>

      <div className="dash-body">
        {/* AI Banner */}
        <div className="ai-banner">
          <div className="ai-banner-dot" />
          <div className="ai-banner-text">
            <strong>{t('aiDetectionActive')}</strong>
            {t('listeningForDistress')}
          </div>
          <div className="ai-waveform">
            {[...Array(7)].map((_, i) => <div key={i} className="wave-bar" />)}
          </div>
        </div>

        {/* AI Live Listening Section */}
        <div className="ai-listen-section">
          <div className="ai-listen-title">
            🎙️ {t('liveDetection')}
            {isListening && <span className="ai-live-badge">● {t('live')}</span>}
          </div>
          <div className="ai-listen-sub">{t('liveDetectionDesc')}</div>
          <button className={`btn-listen ${isListening ? 'listening' : ''}`} onClick={toggleListening}>
            <span>🎙️</span>
            <span>{isListening ? t('stopListening') : t('startListening')}</span>
          </button>
          {isListening && (
            <div className="listen-indicator show">
              <div className="listen-dot" />
              <span>{t('listeningRecording')}</span>
            </div>
          )}
          {detectionResult && (
            <div className={`detection-result show ${detectionResult.type}`}>
              <span style={{ fontSize: '1.3rem' }}>{detectionResult.type === 'distress' ? '⚠️' : '✅'}</span>
              <span>{detectionResult.type === 'distress' ? t('distressDetected') : t('environmentSafe')}</span>
              <span style={{ marginLeft: 'auto', fontSize: '.72rem', color: 'rgba(255,255,255,.4)', fontWeight: 600 }}>
                {(detectionResult.confidence * 100).toFixed(0)}%
              </span>
            </div>
          )}
        </div>

        {/* SOS Button */}
        <div className="sos-area">
          <button className="sos-btn" onClick={triggerSOS}>{t('sos')}</button>
          <div className="sos-label">
            <strong>{t('manualSos')}</strong>
            {t('cancelWindow')}
          </div>
        </div>

        {/* Stats */}
        <div className="stat-row">
          <div className="stat-card"><div className="stat-icon">📍</div><div className="stat-label">{t('location')}</div><div className="stat-val">{t('locationActive')}<span className="stat-badge">{t('locationOn')}</span></div></div>
          <div className="stat-card"><div className="stat-icon">👥</div><div className="stat-label">{t('contacts')}</div><div className="stat-val">2<span className="stat-badge">{t('contactsReady')}</span></div></div>
        </div>
        <div className="stat-row">
          <div className="stat-card"><div className="stat-icon">🧠</div><div className="stat-label">{t('aiModel')}</div><div className="stat-val">{t('aiModelVersion')}<span className="stat-badge">{t('aiModelLive')}</span></div></div>
          <div className="stat-card"><div className="stat-icon">🔋</div><div className="stat-label">{t('battery')}</div><div className="stat-val">87%<span className="stat-badge warn">{t('batteryGood')}</span></div></div>
        </div>

        {/* Services */}
        <div className="services-title">{t('quickServices')}</div>
        <div className="service-grid">
          <div className="service-tile" onClick={() => onNavigate('alerts')}><div className="tile-icon">🚨</div><div className="tile-label">{t('alertHistory')}</div></div>
          <div className="service-tile" onClick={() => onNavigate('chatbot')}><div className="tile-icon">🤖</div><div className="tile-label">{t('aiAssistant')}</div></div>
          <div className="service-tile" onClick={() => showToast('📍 Finding nearest hospitals...')}><div className="tile-icon">🏥</div><div className="tile-label">{t('nearbyHelp')}</div></div>
          <div className="service-tile" onClick={() => showToast('📞 Calling Police 100...')}><div className="tile-icon">👮</div><div className="tile-label">{t('police')}</div></div>
          <div className="service-tile" onClick={() => showToast('🚑 Calling Ambulance 108...')}><div className="tile-icon">🚑</div><div className="tile-label">{t('ambulance')}</div></div>
          <div className="service-tile" onClick={() => onNavigate('settings')}><div className="tile-icon">⚙️</div><div className="tile-label">{t('settings')}</div></div>
        </div>

        {/* Activity */}
        <div className="services-title">{t('recentActivity')}</div>
        <div className="activity-card"><div className="act-icon">✅</div><div className="act-info"><h4>{t('protectionActive')}</h4><p>{t('protectionActiveDesc')}</p></div><span style={{ fontSize: '.7rem', color: 'var(--text)' }}>{t('now')}</span></div>
        <div className="activity-card"><div className="act-icon">📍</div><div className="act-info"><h4>{t('locationVerified')}</h4><p>{t('locationVerifiedDesc')}</p></div><span style={{ fontSize: '.7rem', color: 'var(--text)' }}>1m</span></div>
        <div className="activity-card"><div className="act-icon">👥</div><div className="act-info"><h4>{t('contactsSaved')}</h4><p>{t('contactsSavedDesc')}</p></div><span style={{ fontSize: '.7rem', color: 'var(--text)' }}>2m</span></div>
      </div>

      <BottomNav active="dashboard" onNavigate={onNavigate} triggerSOS={triggerSOS} />
    </div>
  );
}
