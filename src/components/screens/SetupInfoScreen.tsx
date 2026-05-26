'use client';
import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';

interface Props {
  onNavigate: (screen: ScreenId) => void;
  setUserName: (name: string) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function SetupInfoScreen({ onNavigate, setUserName, showToast }: Props) {
  const { t } = useTranslation();
  const [form, setForm] = useState({ fname: '', lname: '', dob: '', blood: '', address: '', pincode: '', phone: '' });
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const sendOTP = () => {
    if (!form.phone) return showToast('⚠️ Enter mobile number first', 'error');
    setOtpSent(true);
    showToast('📱 OTP sent to ' + form.phone);
    setTimeout(() => {
      setOtp(['1', '2', '3', '4', '5', '6']);
      setOtpVerified(true);
      showToast('✅ Number verified!');
    }, 1800);
  };

  const handleOtpChange = (index: number, value: string) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) otpRefs.current[index + 1]?.focus();
    if (newOtp.join('').length === 6) {
      setOtpVerified(true);
      showToast('✅ Number verified!');
    }
  };

  const handleContinue = () => {
    if (!form.fname || !form.address) return showToast('⚠️ Please fill all required fields', 'error');
    setUserName(form.fname);
    showToast('✅ Info saved!');
    setTimeout(() => onNavigate('setup-contacts'), 400);
  };

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <div className="bg-layer" />
      <div className="top-nav">
        <div className="back-btn" onClick={() => onNavigate('auth')}>←</div>
        <span className="nav-title">{t('personalInfo')}</span>
        <span className="nav-step">{t('step1')}</span>
      </div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: '33%' }} /></div>
      <div style={{ padding: 24, position: 'relative', zIndex: 2, overflowY: 'auto', flex: 1 }}>
        <div className="section-label">{t('tellAboutYourself')}</div>
        <div className="section-desc">{t('personalizedSupport')}</div>
        <div className="input-row">
          <div className="input-group"><label>{t('fullName')}</label><input placeholder={t('firstName')} value={form.fname} onChange={(e) => setForm({ ...form, fname: e.target.value })} /></div>
          <div className="input-group"><label>{t('lastName')}</label><input placeholder={t('lastName')} value={form.lname} onChange={(e) => setForm({ ...form, lname: e.target.value })} /></div>
        </div>
        <div className="input-group"><label>{t('dateOfBirth')}</label><input type="date" style={{ colorScheme: 'dark' }} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} /></div>
        <div className="input-group">
          <label>{t('bloodGroup')}</label>
          <select value={form.blood} onChange={(e) => setForm({ ...form, blood: e.target.value })}>
            <option value="">{t('selectBloodGroup')}</option>
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="input-group"><label>{t('homeAddress')}</label><input placeholder="Street, City, State" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div className="input-group"><label>{t('pincodeZip')}</label><input placeholder="600001" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} /></div>

        {/* OTP Section */}
        <div style={{ background: 'rgba(232,28,28,.05)', border: '1px solid rgba(232,28,28,.18)', borderRadius: 16, padding: 18, marginTop: 4 }}>
          <div style={{ fontFamily: "'Montserrat'", fontWeight: 700, fontSize: '.86rem', marginBottom: 4 }}>{t('mobileVerification')}</div>
          <div style={{ fontSize: '.76rem', color: 'var(--text)', marginBottom: 12 }}>
            {t('otpSentTo')} <strong style={{ color: '#fff' }}>{form.phone || 'your number'}</strong>
            {otpVerified && <span className="verify-badge" style={{ marginLeft: 8 }}>{t('verified')}</span>}
          </div>
          <div className="input-group" style={{ marginBottom: 10 }}>
            <label>{t('mobileNumber')}</label>
            <input type="tel" placeholder="+91 9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <button className="btn-outline" style={{ marginTop: 0, fontSize: '.8rem', padding: 11 }} onClick={sendOTP}>
            {otpSent ? t('resendOtp') : t('sendOtp')}
          </button>
          {otpSent && (
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: '.76rem', color: 'var(--text)', marginBottom: 8 }}>{t('enterOtp')}</div>
              <div className="otp-row">
                {otp.map((digit, i) => (
                  <input key={i} type="text" maxLength={1} value={digit}
                    ref={(el) => { otpRefs.current[i] = el; }}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                  />
                ))}
              </div>
              <div style={{ fontSize: '.74rem', color: 'var(--text)', marginTop: 8 }}>
                {t('didntReceive')} <span style={{ color: 'var(--red)', cursor: 'pointer' }} onClick={sendOTP}>{t('resendOtp')}</span>
              </div>
            </div>
          )}
        </div>
        <button className="btn-main" style={{ marginTop: 20 }} onClick={handleContinue}>{t('continueBtn')}</button>
      </div>
    </div>
  );
}
