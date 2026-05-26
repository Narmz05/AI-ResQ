'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';

interface Props {
  onNavigate: (screen: ScreenId) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function SetupContactsScreen({ onNavigate, showToast }: Props) {
  const { t } = useTranslation();
  const [parent, setParent] = useState({ name: '', relation: t('father'), phone: '', email: '' });
  const [relative, setRelative] = useState({ name: '', relation: t('uncle'), phone: '' });

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <div className="bg-layer" />
      <div className="top-nav">
        <div className="back-btn" onClick={() => onNavigate('setup-info')}>←</div>
        <span className="nav-title">{t('emergencyContacts')}</span>
        <span className="nav-step">{t('step2')}</span>
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: '66%' }} /></div>
      <div style={{ padding: 24, position: 'relative', zIndex: 2, overflowY: 'auto', flex: 1 }}>
        <div className="section-label">{t('addTrustedContacts')}</div>
        <div className="section-desc">{t('trustedContactsDesc')}</div>

        <div className="contact-card">
          <div className="contact-card-header">
            <div className="contact-avatar parent">👨‍👩‍👧</div>
            <div>
              <h3 style={{ fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.9rem' }}>{t('parentGuardian')}</h3>
              <p style={{ fontSize: '.74rem', color: 'var(--text)' }}>{t('primaryContact')}</p>
            </div>
          </div>
          <div className="input-row">
            <div className="input-group"><label>{t('firstName')}</label><input placeholder={t('parentGuardian')} value={parent.name} onChange={(e) => setParent({ ...parent, name: e.target.value })} /></div>
            <div className="input-group"><label>{t('relationship')}</label>
              <select value={parent.relation} onChange={(e) => setParent({ ...parent, relation: e.target.value })}>
                <option value={t('father')}>{t('father')}</option>
                <option value={t('mother')}>{t('mother')}</option>
                <option value={t('guardian')}>{t('guardian')}</option>
              </select>
            </div>
          </div>
          <div className="input-group"><label>{t('mobileNumber')}</label><input type="tel" placeholder="+91 9876543210" value={parent.phone} onChange={(e) => setParent({ ...parent, phone: e.target.value })} /></div>
          <div className="input-group"><label>{t('emailOptional')}</label><input type="email" placeholder="parent@email.com" value={parent.email} onChange={(e) => setParent({ ...parent, email: e.target.value })} /></div>
        </div>

        <div className="contact-card">
          <div className="contact-card-header">
            <div className="contact-avatar relative">👥</div>
            <div>
              <h3 style={{ fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.9rem' }}>{t('relativeFriend')}</h3>
              <p style={{ fontSize: '.74rem', color: 'var(--text)' }}>{t('secondaryContact')}</p>
            </div>
          </div>
          <div className="input-row">
            <div className="input-group"><label>{t('firstName')}</label><input placeholder={t('contactName')} value={relative.name} onChange={(e) => setRelative({ ...relative, name: e.target.value })} /></div>
            <div className="input-group"><label>{t('relationship')}</label>
              <select value={relative.relation} onChange={(e) => setRelative({ ...relative, relation: e.target.value })}>
                <option value={t('uncle')}>{t('uncle')}</option>
                <option value={t('aunt')}>{t('aunt')}</option>
                <option value={t('sibling')}>{t('sibling')}</option>
                <option value={t('cousin')}>{t('cousin')}</option>
                <option value={t('friend')}>{t('friend')}</option>
                <option value={t('neighbour')}>{t('neighbour')}</option>
              </select>
            </div>
          </div>
          <div className="input-group"><label>{t('mobileNumber')}</label><input type="tel" placeholder="+91 9876543210" value={relative.phone} onChange={(e) => setRelative({ ...relative, phone: e.target.value })} /></div>
        </div>

        <button className="btn-outline" onClick={() => showToast('➕ Extra contact slot added!')}>{t('addAnotherContact')}</button>
        <button className="btn-main" style={{ marginTop: 16 }} onClick={() => { showToast('✅ Contacts saved!'); setTimeout(() => onNavigate('dashboard'), 600); }}>
          {t('activateProtection')}
        </button>
      </div>
    </div>
  );
}
