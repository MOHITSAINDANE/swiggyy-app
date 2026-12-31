import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { useCountdown } from '../hooks/useCountdown';
import { AuthFoodStrip, BrandMark } from '../components/FoodVisual';

const COUNTRIES = [
  { code: '+91', flag: '🇮🇳', label: 'India' },
  { code: '+1', flag: '🇺🇸', label: 'USA' },
  { code: '+44', flag: '🇬🇧', label: 'UK' },
  { code: '+971', flag: '🇦🇪', label: 'UAE' },
];

export default function Login() {
  const { user, login, enterGuest, setModal, notify } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const nextPath = loc.state?.next || null;

  const [step, setStep] = useState(0); // 0 = phone, 1 = otp
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [showCC, setShowCC] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [demoOtp, setDemoOtp] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [channelMsg, setChannelMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const boxRefs = useRef([]);
  const timer = useCountdown(30, step === 1);

  useEffect(() => {
    if (step === 1) boxRefs.current[0]?.focus();
  }, [step]);

  if (user) return <Navigate to={nextPath || '/'} replace />;

  const validPhone = /^[6-9][0-9]{9}$/.test(phone);
  const otpString = digits.join('');

  const sendOtp = async (channel = 'sms') => {
    if (!validPhone) {
      setErr('Enter a valid 10-digit mobile number starting with 6-9');
      return;
    }
    setErr('');
    setBusy(true);
    try {
      const d = await api('/auth/otp', { method: 'POST', body: { phone, channel } });
      setDemoOtp(d.demoOtp);
      setOtpToken(d.otpToken || '');
      setChannelMsg(d.message);
      setDigits(['', '', '', '', '', '']);
      setStep(1);
      timer.reset(d.resendIn || 30);
      notify(channel === 'call' ? 'Voice call OTP triggered (demo)' : 'OTP sent via SMS (demo)', 'ok');
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const verifyOtp = async (codeOverride) => {
    const code = codeOverride || otpString;
    if (code.length !== 6) {
      setErr('Enter all 6 digits of your verification code');
      return;
    }
    setErr('');
    setBusy(true);
    try {
      const d = await api('/auth/verify', { method: 'POST', body: { phone, otp: code, name, otpToken } });
      login(d.token, d.user);
      if (nextPath) nav(nextPath, { replace: true });
      else nav('/location', { state: { fromLogin: true } });
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const onDigitChange = (idx, val) => {
    const cleaned = val.replace(/\D/g, '');
    if (cleaned.length > 1) {
      const next = ['', '', '', '', '', ''];
      cleaned.slice(0, 6).split('').forEach((ch, i) => (next[i] = ch));
      setDigits(next);
      const focusIdx = Math.min(cleaned.length, 5);
      boxRefs.current[focusIdx]?.focus();
      if (cleaned.length >= 6) verifyOtp(next.join(''));
      return;
    }
    const next = [...digits];
    next[idx] = cleaned;
    setDigits(next);
    if (cleaned && idx < 5) boxRefs.current[idx + 1]?.focus();
    const joined = next.join('');
    if (joined.length === 6) verifyOtp(joined);
  };

  const onDigitKey = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      boxRefs.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) boxRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) boxRefs.current[idx + 1]?.focus();
  };

  const autoFill = () => {
    if (!demoOtp) return;
    setDigits(demoOtp.split(''));
    setTimeout(() => verifyOtp(demoOtp), 120);
  };

  const skip = () => {
    enterGuest();
    nav('/');
  };

  return (
    <main className="screen auth-screen">
      <section className="auth-hero">
        {step === 0 && (
          <button className="skip-pill" onClick={skip}>Skip</button>
        )}
        <div className="auth-brand">
          <BrandMark size={54} light />
          <p className="auth-tagline">One app for food, grocery, dining &amp; more in minutes!</p>
        </div>
        <AuthFoodStrip />
      </section>

      <section className="auth-sheet">
        {step === 0 ? (
          <form onSubmit={e => { e.preventDefault(); sendOtp('sms'); }} className="auth-form">
            <h2>Enter your number</h2>

            <div className="float-field">
              <span className="float-lbl">Mobile Number</span>
              <div className="cc-wrap">
                <button
                  type="button"
                  className="cc-btn"
                  onClick={() => setShowCC(v => !v)}
                  aria-label="Select country code"
                >
                  <span>{country.flag}</span>
                  <span>{country.code}</span>
                  <span className="cc-caret">▾</span>
                </button>
                {showCC && (
                  <div className="cc-menu" role="listbox">
                    {COUNTRIES.map(c => (
                      <button
                        type="button"
                        key={c.code}
                        onClick={() => { setCountry(c); setShowCC(false); }}
                      >
                        {c.flag} {c.label} ({c.code})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="cc-div" aria-hidden="true" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                autoComplete="tel-national"
                aria-label="Mobile number"
              />
            </div>

            <div className="float-field subtle">
              <span className="float-lbl">Your Name (optional for new users)</span>
              <input
                type="text"
                placeholder="e.g. Aarav Patel"
                value={name}
                onChange={e => setName(e.target.value)}
                autoComplete="name"
                aria-label="Your name"
              />
            </div>

            {err && <p className="err" role="alert">{err}</p>}

            <div className="auth-spacer" />

            <button className="btn btn-org" disabled={!validPhone || busy}>
              {busy ? 'Sending code…' : 'Continue'}
            </button>

            <p className="legal-copy">
              By clicking, I accept the{' '}
              <button type="button" onClick={() => setModal({ type: 'legal', doc: 'privacy' })}>Privacy policy</button>,{' '}
              <button type="button" onClick={() => setModal({ type: 'legal', doc: 'terms' })}>Swiggyy terms of use</button> and{' '}
              <button type="button" onClick={() => setModal({ type: 'legal', doc: 'mart' })}>BiteMart terms of use</button>
            </p>
          </form>
        ) : (
          <div className="auth-form">
            <h2>Enter verification code</h2>
            <p className="otp-sent">
              Sent to <b>{country.code} {phone}</b>
              <button
                type="button"
                className="edit-num-btn"
                onClick={() => { setStep(0); setErr(''); }}
                aria-label="Edit mobile number"
              >
                ✎
              </button>
            </p>

            <div className="otp-grid" role="group" aria-label="6-digit OTP verification code">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={el => (boxRefs.current[i] = el)}
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  className={`otp-box ${d ? 'filled' : ''}`}
                  value={d}
                  onChange={e => onDigitChange(i, e.target.value)}
                  onKeyDown={e => onDigitKey(i, e)}
                  aria-label={`OTP digit ${i + 1}`}
                />
              ))}
            </div>

            {demoOtp && (
              <div className="demo-otp-bar">
                <div>
                  <span className="demo-badge">DEMO OTP</span>
                  <b>{demoOtp}</b>
                  <div className="mu">{channelMsg}</div>
                </div>
                <button type="button" className="autofill-btn" onClick={autoFill}>Auto-fill</button>
              </div>
            )}

            <div className="otp-timer-row">
              {timer.done ? (
                <span>Didn&apos;t receive the code? Resend via:</span>
              ) : (
                <span>Get verification code again in <b className="orange-txt">{timer.mmss}</b></span>
              )}
            </div>

            <div className="resend-grid">
              <button type="button" className="resend-btn" disabled={!timer.done || busy} onClick={() => sendOtp('sms')}>
                Get via SMS
              </button>
              <button type="button" className="resend-btn" disabled={!timer.done || busy} onClick={() => sendOtp('call')}>
                Get via Call
              </button>
            </div>

            {err && <p className="err" role="alert">{err}</p>}

            <div className="auth-spacer" />

            <button
              type="button"
              className="btn btn-org"
              disabled={otpString.length < 6 || busy}
              onClick={() => verifyOtp()}
            >
              {busy ? 'Verifying…' : 'Verify & Continue'}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
