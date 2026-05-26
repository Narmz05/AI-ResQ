'use client';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenId } from '@/app/page';

interface AuthProps {
  onNavigate: (screen: ScreenId) => void;
  setUserName: (name: string) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function AuthScreen({ onNavigate, setUserName, showToast }: AuthProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'signup' | 'login'>('signup');
  const [form, setForm] = useState({ fname: '', lname: '', email: '', phone: '', password: '', cpassword: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState<Record<string, boolean>>({});

  const handleSignup = () => {
    if (!form.fname || !form.lname || !form.email || !form.phone || !form.password) {
      return showToast('⚠️ Please fill all fields', 'error');
    }
    if (form.password !== form.cpassword) return showToast('⚠️ Passwords do not match', 'error');
    if (form.password.length < 8) return showToast('⚠️ Password needs 8+ characters', 'error');
    setUserName(form.fname);
    showToast('✅ Account created!');
    setTimeout(() => onNavigate('setup-info'), 600);
  };

  const handleLogin = () => {
    if (!loginForm.email || !loginForm.password) return showToast('⚠️ Please fill all fields', 'error');
    setUserName('User');
    showToast('✅ Welcome back!');
    setTimeout(() => onNavigate('dashboard'), 600);
  };

  return (
    <div className="screen" style={{ background: 'var(--black)', minHeight: '100vh' }}>
      <div className="bg-layer" />
      <div style={{ padding: '54px 24px 0', position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <div style={{ fontFamily: "'Exo 2', sans-serif", fontSize: '2.4rem', letterSpacing: -0.5, fontWeight: 900, fontStyle: 'italic' }}>
          Res<span style={{ color: 'var(--red)' }}>Q</span>
        </div>
        <div style={{ fontSize: '.72rem', color: 'var(--text)', letterSpacing: 2, textTransform: 'uppercase', marginTop: 4 }}>
          {t('authTagline')}
        </div>
      </div>

      <div className="auth-tabs" style={{ position: 'relative', zIndex: 2 }}>
        <div className={`auth-tab ${tab === 'signup' ? 'active' : ''}`} onClick={() => setTab('signup')}>{t('createAccount')}</div>
        <div className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>{t('signIn')}</div>
      </div>

      {tab === 'signup' && (
        <div style={{ padding: '28px 24px 24px', position: 'relative', zIndex: 2, animation: 'fadeUp .3s ease both', overflowY: 'auto', flex: 1 }}>
          <p style={{ fontSize: '.82rem', color: 'var(--text)', marginBottom: 24 }}>{t('joinResQ')}</p>
          <div className="input-row">
            <div className="input-group"><label>{t('firstName')}</label><input type="text" placeholder="John" value={form.fname} onChange={(e) => setForm({ ...form, fname: e.target.value })} /></div>
            <div className="input-group"><label>{t('lastName')}</label><input type="text" placeholder="Doe" value={form.lname} onChange={(e) => setForm({ ...form, lname: e.target.value })} /></div>
          </div>
          <div className="input-group"><label>{t('emailAddress')}</label><input type="email" placeholder="john@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="input-group"><label>{t('mobileNumber')}</label><input type="tel" placeholder="+91 9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="input-group" style={{ position: 'relative' }}>
            <label>{t('password')}</label>
            <input type={showPass.sp ? 'text' : 'password'} placeholder="Min. 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <span className="pass-toggle" onClick={() => setShowPass({ ...showPass, sp: !showPass.sp })}>{showPass.sp ? '🙈' : '👁'}</span>
          </div>
          <div className="input-group" style={{ position: 'relative' }}>
            <label>{t('confirmPassword')}</label>
            <input type={showPass.cp ? 'text' : 'password'} placeholder="Re-enter password" value={form.cpassword} onChange={(e) => setForm({ ...form, cpassword: e.target.value })} />
            <span className="pass-toggle" onClick={() => setShowPass({ ...showPass, cp: !showPass.cp })}>{showPass.cp ? '🙈' : '👁'}</span>
          </div>
          <button className="btn-main" onClick={handleSignup}>{t('createAccountBtn')}</button>
          <div className="divider">{t('orContinueWith')}</div>
          <div className="social-auth">
            <button className="social-btn">🔵 Google</button>
            <button className="social-btn">🍎 Apple</button>
          </div>
          <div style={{ fontSize: '.72rem', color: 'rgba(255,255,255,.28)', textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
            {t('termsText')} <span style={{ color:'var(--red)', cursor:'pointer' }}>{t('termsLink')}</span> {t('andText')} <span style={{ color:'var(--red)', cursor:'pointer' }}>{t('privacyLink')}</span>
          </div>
        </div>
      )}

      {tab === 'login' && (
        <div style={{ padding: '28px 24px 24px', position: 'relative', zIndex: 2, animation: 'fadeUp .3s ease both' }}>
          <p style={{ fontSize: '.82rem', color: 'var(--text)', marginBottom: 24 }}>{t('welcomeBack')}</p>
          <div className="input-group"><label>{t('emailOrMobile')}</label><input type="text" placeholder="john@example.com" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} /></div>
          <div className="input-group" style={{ position: 'relative' }}>
            <label>{t('password')}</label>
            <input type={showPass.lp ? 'text' : 'password'} placeholder={t('yourPassword')} value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} />
            <span className="pass-toggle" onClick={() => setShowPass({ ...showPass, lp: !showPass.lp })}>{showPass.lp ? '🙈' : '👁'}</span>
          </div>
          <div style={{ textAlign: 'right', marginBottom: 10 }}><span style={{ fontSize: '.76rem', color: 'var(--red)', cursor: 'pointer' }}>{t('forgotPassword')}</span></div>
          <button className="btn-main" onClick={handleLogin}>{t('signInBtn')}</button>
          <div className="divider">{t('orContinueWith')}</div>
          <div className="social-auth">
            <button className="social-btn">🔵 Google</button>
            <button className="social-btn">🍎 Apple</button>
          </div>
        </div>
      )}
    </div>
  );
}
