'use client';
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';
import BottomNav from '@/components/BottomNav';

interface Props {
  onNavigate: (screen: ScreenId) => void;
  triggerSOS: () => void;
  onDistressDetected: (data: any) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function AlertsScreen({ onNavigate, triggerSOS, onDistressDetected, showToast }: Props) {
  const { t } = useTranslation();
  const [aiOn, setAiOn] = useState(true);
  const [aiConf, setAiConf] = useState(0.04);
  const [isListening, setIsListening] = useState(false);
  const [detectionResult, setDetectionResult] = useState<{ type: string; confidence: number } | null>(null);
  const [contacts, setContacts] = useState([
    { id: '1', name: 'Mom', phone: '+91 98765 43210', emoji: '👩' },
    { id: '2', name: 'Dad', phone: '+91 98765 43211', emoji: '👨' },
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });
  const [incidents, setIncidents] = useState([
    { id: '1', type: 'distress', confidence: 0.87, time: `2 ${t('now')}`, location: '12.97°N, 77.59°E' },
  ]);

  useEffect(() => {
    if (!aiOn) return;
    const interval = setInterval(() => {
      setAiConf(parseFloat((Math.random() * 0.07 + 0.01).toFixed(2)));
    }, 1600);
    return () => clearInterval(interval);
  }, [aiOn]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      setIsListening(false);
      const isDistress = Math.random() < 0.2;
      const confidence = isDistress ? 0.75 + Math.random() * 0.2 : 0.02 + Math.random() * 0.08;
      const result = { type: isDistress ? 'distress' : 'safe', confidence: parseFloat(confidence.toFixed(2)) };
      setDetectionResult(result);
      if (isDistress) {
        setIncidents(prev => [{ id: Date.now().toString(), type: 'distress', confidence: result.confidence, time: t('now'), location: '12.97°N, 77.59°E' }, ...prev]);
        onDistressDetected({ lat: '12.9716', lng: '77.5946', confidence: result.confidence });
      }
    } else {
      setIsListening(true);
      setDetectionResult(null);
      setTimeout(() => {
        setIsListening(false);
        const isDistress = Math.random() < 0.2;
        const confidence = isDistress ? 0.75 + Math.random() * 0.2 : 0.02 + Math.random() * 0.08;
        const result = { type: isDistress ? 'distress' : 'safe', confidence: parseFloat(confidence.toFixed(2)) };
        setDetectionResult(result);
        if (isDistress) {
          setIncidents(prev => [{ id: Date.now().toString(), type: 'distress', confidence: result.confidence, time: t('now'), location: '12.9716', lng: '77.5946' }, ...prev]);
          onDistressDetected({ lat: '12.9716', lng: '77.5946', confidence: result.confidence });
        }
      }, 5000);
    }
  }, [isListening, onDistressDetected, t]);

  const addContact = () => {
    if (!newContact.name || !newContact.phone) return showToast('⚠️ Fill all fields', 'error');
    setContacts(prev => [...prev, { id: Date.now().toString(), name: newContact.name, phone: newContact.phone, emoji: '👤' }]);
    setNewContact({ name: '', phone: '' });
    setShowAddForm(false);
    showToast('✅ Contact added!');
  };

  const deleteContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
    showToast('🗑 Contact removed');
  };

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <div className="bg-layer" />
      <div className="top-nav">
        <div className="back-btn" onClick={() => onNavigate('dashboard')}>←</div>
        <span className="nav-title">{t('alertCenter')}</span>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 120px', position: 'relative', zIndex: 2 }}>
        {/* AI Detection Card */}
        <div className="ai-detect-card" style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <span style={{ fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.88rem' }}>{aiOn ? t('aiDetectionLive') : t('aiDetectionPaused')}</span>
            <button className={`toggle ${aiOn ? 'on' : ''}`} onClick={() => setAiOn(!aiOn)} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: '.72rem', color: 'var(--text)', minWidth: 70 }}>{t('confidence')}</span>
            <div className="conf-bar"><div className="conf-fill" style={{ width: `${aiConf * 100}%` }} /></div>
            <span style={{ fontSize: '.72rem', color: 'var(--red)', fontWeight: 700, minWidth: 36, textAlign: 'right' }}>{aiConf.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '.72rem', color: 'var(--text)', minWidth: 70 }}>{t('status')}</span>
            <span style={{ fontSize: '.75rem', color: 'var(--green)', fontWeight: 600 }}>
              {aiOn ? t('monitoringNoDistress') : t('monitoringPaused')}
            </span>
          </div>
        </div>

        {/* AI Live Listen */}
        <div className="ai-listen-section" style={{ marginBottom: 16 }}>
          <div className="ai-listen-title">
            🎙️ {t('liveAudioDetection')}
            {isListening && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 2, height: 20, marginLeft: 'auto' }}>
                {[6, 14, 10, 18, 10].map((h, i) => (
                  <div key={i} className="wave-bar" style={{ height: h, animation: `waveA 0.9s ${i * 0.12}s ease-in-out infinite` }} />
                ))}
              </div>
            )}
          </div>
          <div className="ai-listen-sub">{t('sendMicAudio')}</div>
          <button className={`btn-listen ${isListening ? 'listening' : ''}`} onClick={toggleListening}>
            <span>🎙️</span>
            <span>{isListening ? t('stopListening') : t('startListening')}</span>
          </button>
          {isListening && <div className="listen-indicator show"><div className="listen-dot" /><span>{t('listeningRecording')}</span></div>}
          {detectionResult && (
            <div className={`detection-result show ${detectionResult.type}`}>
              <span style={{ fontSize: '1.3rem' }}>{detectionResult.type === 'distress' ? '⚠️' : '✅'}</span>
              <span>{detectionResult.type === 'distress' ? t('distressDetected') : t('environmentSafe')}</span>
              <span style={{ marginLeft: 'auto', fontSize: '.72rem', color: 'rgba(255,255,255,.4)', fontWeight: 600 }}>{(detectionResult.confidence * 100).toFixed(0)}%</span>
            </div>
          )}
        </div>

        {/* Emergency Contacts Manager */}
        <div className="ec-section">
          <div className="ec-section-title">
            👥 {t('emergencyContacts')}
            <button style={{ padding: '6px 14px', fontSize: '.72rem', border: '1px solid rgba(232,28,28,.3)', color: 'var(--red)', background: 'transparent', borderRadius: 8, cursor: 'pointer', fontFamily: "'Montserrat'", fontWeight: 700 }} onClick={() => setShowAddForm(true)}>{t('addBtn')}</button>
          </div>
          {contacts.map(c => (
            <div key={c.id} className="ec-card">
              <div className="ec-avatar">{c.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.86rem', marginBottom: 2 }}>{c.name}</div>
                <div style={{ fontSize: '.74rem', color: 'var(--text)' }}>{c.phone}</div>
              </div>
              <button className="ec-del" onClick={() => deleteContact(c.id)}>✕</button>
            </div>
          ))}
          {showAddForm && (
            <div style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 14, padding: 16, marginBottom: 10, animation: 'fadeUp .3s ease' }}>
              <div className="input-group" style={{ marginBottom: 10 }}><label>{t('contactName')}</label><input placeholder="e.g. Mom" value={newContact.name} onChange={e => setNewContact({ ...newContact, name: e.target.value })} /></div>
              <div className="input-group" style={{ marginBottom: 12 }}><label>{t('phoneNumber')}</label><input type="tel" placeholder="+91 9876543210" value={newContact.phone} onChange={e => setNewContact({ ...newContact, phone: e.target.value })} /></div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={addContact} style={{ flex: 2, padding: 11, borderRadius: 11, border: 'none', background: 'linear-gradient(135deg, var(--red), var(--red2))', color: '#fff', fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.82rem', cursor: 'pointer' }}>{t('saveContact')}</button>
                <button onClick={() => setShowAddForm(false)} style={{ flex: 1, padding: 11, borderRadius: 11, border: '1.5px solid rgba(255,255,255,.12)', background: 'transparent', color: 'rgba(255,255,255,.45)', fontFamily: "'Montserrat'", fontWeight: 600, fontSize: '.82rem', cursor: 'pointer' }}>{t('cancel')}</button>
              </div>
            </div>
          )}
          <button onClick={() => { triggerSOS(); }} style={{ width: '100%', padding: 14, borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, #b00000, #e81c1c)', color: '#fff', fontFamily: "'Montserrat'", fontWeight: 800, fontSize: '.92rem', cursor: 'pointer', boxShadow: '0 8px 28px rgba(232,28,28,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8 }}>
            🚨 {t('sendSosToContacts')}
          </button>
        </div>

        {/* Incident History */}
        <div style={{ marginTop: 8 }}>
          <div style={{ fontFamily: "'Montserrat'", fontWeight: 800, fontSize: '.9rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            {t('incidentHistory')}
            <button onClick={() => { setIncidents([]); showToast(`🗑 ${t('clearAll')}`); }} style={{ marginLeft: 'auto', padding: '4px 10px', borderRadius: 8, border: '1px solid rgba(255,255,255,.1)', background: 'transparent', color: 'rgba(255,255,255,.3)', fontSize: '.68rem', cursor: 'pointer', fontFamily: "'Montserrat'", fontWeight: 600 }}>{t('clearAll')}</button>
          </div>
          {incidents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 20px', background: 'rgba(255,255,255,.02)', border: '1px dashed rgba(255,255,255,.08)', borderRadius: 14, color: 'rgba(255,255,255,.25)', fontSize: '.8rem' }}>
              <span style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }}>🛡️</span>
              {t('noIncidents')}
            </div>
          ) : incidents.map(inc => (
            <div key={inc.id} className="incident-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="incident-badge">⚠️ {inc.type.toUpperCase()}</span>
                <span style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.28)' }}>{inc.time}</span>
              </div>
              <div style={{ fontSize: '.74rem', color: 'var(--text)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>📍 {inc.location}</div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '.7rem', color: 'rgba(255,255,255,.4)' }}>
                {t('confidence')}:
                <div style={{ width: 60, height: 4, background: 'rgba(255,255,255,.1)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'linear-gradient(90deg, var(--red), var(--red2))', borderRadius: 3, width: `${inc.confidence * 100}%` }} />
                </div>
                {(inc.confidence * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>

        {/* All Clear Banner */}
        <div style={{ background: 'rgba(74,222,128,.06)', border: '1.5px solid rgba(74,222,128,.2)', borderRadius: 14, padding: 16, marginTop: 18, marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: '1.3rem' }}>🛡️</span>
            <div style={{ flex: 1, fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.88rem' }}>{t('allClear')}</div>
            <span className="verify-badge">{t('safe')}</span>
          </div>
          <div style={{ fontSize: '.72rem', color: 'rgba(255,255,255,.4)' }}>{t('lastChecked')}</div>
        </div>

        {/* Alert Triggers */}
        <div className="alert-section-title">{t('alertTriggers')}</div>
        <div className="activity-card"><div className="act-icon">🧠</div><div className="act-info"><h4>{t('aiAudioDetection')}</h4><p>{t('aiAudioDetectionDesc')}</p></div><button className="toggle on" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} /></div>
        <div className="activity-card"><div className="act-icon">👆</div><div className="act-info"><h4>{t('threeFingerSos')}</h4><p>{t('threeFingerSosDesc')}</p></div><button className="toggle on" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} /></div>
        <div className="activity-card"><div className="act-icon">🗣️</div><div className="act-info"><h4>{t('voiceTrigger')}</h4><p>{t('voiceTriggerDesc')}</p></div><button className="toggle" onClick={(e) => (e.target as HTMLElement).classList.toggle('on')} /></div>

        {/* Alert History */}
        <div className="alert-section-title" style={{ marginTop: 18 }}>{t('alertHistory')}</div>
        <div className="alert-history">
          <div className="alert-row"><div className="alert-dot green" /><div style={{ flex: 1 }}><h5 style={{ fontSize: '.82rem', fontWeight: 600, marginBottom: 2 }}>{t('setupCompleted')}</h5><p style={{ fontSize: '.7rem', color: 'var(--text)' }}>{t('setupCompletedDesc')}</p></div><div style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.28)' }}>{t('now')}</div></div>
          <div className="alert-row"><div className="alert-dot blue" /><div style={{ flex: 1 }}><h5 style={{ fontSize: '.82rem', fontWeight: 600, marginBottom: 2 }}>{t('aiModelLoaded')}</h5><p style={{ fontSize: '.7rem', color: 'var(--text)' }}>{t('aiModelLoadedDesc')}</p></div><div style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.28)' }}>2m</div></div>
          <div className="alert-row"><div className="alert-dot green" /><div style={{ flex: 1 }}><h5 style={{ fontSize: '.82rem', fontWeight: 600, marginBottom: 2 }}>{t('testAlertSent')}</h5><p style={{ fontSize: '.7rem', color: 'var(--text)' }}>{t('testAlertSentDesc')}</p></div><div style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.28)' }}>5m</div></div>
          <div className="alert-row"><div className="alert-dot yellow" /><div style={{ flex: 1 }}><h5 style={{ fontSize: '.82rem', fontWeight: 600, marginBottom: 2 }}>{t('locationAccess')}</h5><p style={{ fontSize: '.7rem', color: 'var(--text)' }}>{t('locationAccessDesc')}</p></div><div style={{ fontSize: '.68rem', color: 'rgba(255,255,255,.28)' }}>10m</div></div>
        </div>
      </div>

      <BottomNav active="alerts" onNavigate={onNavigate} triggerSOS={triggerSOS} />
    </div>
  );
}
