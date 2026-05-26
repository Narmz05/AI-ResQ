'use client';
import { useTranslation } from 'react-i18next';

interface DistressPopupProps {
  isOpen: boolean;
  data: any;
  onDismiss: () => void;
  onSOS: () => void;
}

export default function DistressPopup({ isOpen, data, onDismiss, onSOS }: DistressPopupProps) {
  const { t } = useTranslation();
  if (!isOpen) return null;

  return (
    <div className="distress-overlay show">
      <div className="distress-popup">
        <div style={{
          width: 80, height: 80, borderRadius: '50%', margin: '0 auto 16px',
          background: 'rgba(232,28,28,.15)', border: '2px solid rgba(232,28,28,.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem',
          animation: 'ringPulse 1s infinite',
        }}>⚠️</div>
        <div style={{ fontFamily: "'Exo 2', sans-serif", fontWeight: 900, fontSize: '1.5rem', color: 'var(--red)', marginBottom: 6, fontStyle: 'italic' }}>
          {t('distressDetectedTitle')}
        </div>
        <div style={{ fontSize: '.82rem', color: 'rgba(255,255,255,.65)', marginBottom: 18, lineHeight: 1.6 }}>
          {t('distressDetectedDesc').split('\n').map((line: string, i: number) => <span key={i}>{line}{i === 0 && <br />}</span>)}
        </div>
        <div style={{
          background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.1)',
          borderRadius: 12, padding: '12px 16px', marginBottom: 18, textAlign: 'left',
          fontSize: '.78rem', color: 'rgba(255,255,255,.55)',
        }}>
          <strong style={{ color: '#fff', display: 'block', marginBottom: 6, fontSize: '.82rem' }}>{t('yourCurrentLocation')}</strong>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span style={{ color: 'rgba(255,255,255,.35)' }}>{t('latitude')}</span>
            <span style={{ color: 'rgba(255,255,255,.75)', fontFamily: 'monospace', fontSize: '.76rem' }}>{data?.lat || t('fetching')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
            <span style={{ color: 'rgba(255,255,255,.35)' }}>{t('longitude')}</span>
            <span style={{ color: 'rgba(255,255,255,.75)', fontFamily: 'monospace', fontSize: '.76rem' }}>{data?.lng || t('fetching')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ color: 'rgba(255,255,255,.35)' }}>{t('confidence')}</span>
            <span style={{ color: 'var(--red)', fontFamily: 'monospace', fontSize: '.76rem' }}>{data?.confidence ? `${(data.confidence * 100).toFixed(0)}%` : '—'}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onDismiss} style={{
            flex: 1, padding: 13, borderRadius: 12, border: '1.5px solid var(--border)',
            background: 'transparent', color: 'rgba(255,255,255,.5)',
            fontFamily: "'Montserrat', sans-serif", fontWeight: 700, fontSize: '.84rem', cursor: 'pointer',
          }}>{t('falseAlarm')}</button>
          <button onClick={onSOS} style={{
            flex: 2, padding: 13, borderRadius: 12, border: 'none',
            background: 'linear-gradient(135deg, var(--red), var(--red2))', color: '#fff',
            fontFamily: "'Montserrat', sans-serif", fontWeight: 800, fontSize: '.84rem', cursor: 'pointer',
            boxShadow: '0 6px 20px rgba(232,28,28,.35)',
          }}>{t('sendSosNow')}</button>
        </div>
      </div>
    </div>
  );
}
