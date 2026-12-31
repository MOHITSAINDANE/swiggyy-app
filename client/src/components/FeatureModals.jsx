import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { LocationPermissionModal, NotificationPermissionModal } from './PermissionModals';

export function GlobalModals() {
  const { modal, setModal, pendingCartItem, setPendingCartItem, confirmReplaceCart, toast, dismissToast } = useApp();

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setModal(null);
        setPendingCartItem(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setModal, setPendingCartItem]);

  return (
    <>
      {modal === 'location' && <LocationPermissionModal onDone={() => setModal(null)} />}
      {modal === 'notif' && <NotificationPermissionModal onDone={() => setModal(null)} />}
      {modal === 'recap' && <RecapModal onClose={() => setModal(null)} />}
      {modal === 'reward' && <WinRewardModal onClose={() => setModal(null)} />}
      {modal === 'menu' && <MenuDrawer onClose={() => setModal(null)} />}
      {modal === 'voice' && <VoiceSearchModal onClose={() => setModal(null)} />}
      {modal === 'requestAddr' && <RequestAddressModal onClose={() => setModal(null)} />}
      {modal?.type === 'legal' && <LegalModal doc={modal.doc} onClose={() => setModal(null)} />}

      {pendingCartItem && (
        <div className="ov" onClick={() => setPendingCartItem(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Replace cart" onClick={e => e.stopPropagation()}>
            <h3>Replace cart item?</h3>
            <p className="mu">
              Your cart contains dishes from <b>{pendingCartItem.fromName}</b>. Discard selection and add items from <b>{pendingCartItem.rname}</b>?
            </p>
            <div className="row2">
              <button className="btn gh" onClick={() => setPendingCartItem(null)}>No, keep</button>
              <button className="btn" onClick={confirmReplaceCart}>Yes, replace</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.tone}`} role="status" aria-live="polite">
          <span className="toast-msg">{toast.msg}</span>
          <button className="toast-x" onClick={dismissToast} aria-label="Dismiss notification">✕</button>
        </div>
      )}
    </>
  );
}

function RecapModal({ onClose }) {
  const [data, setData] = useState(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    api('/recap').then(setData).catch(() => {});
  }, []);

  const slides = data ? [
    {
      kicker: 'HOW INDIA SWIGGYY’D · 2026',
      title: `Hey ${data.userName}!`,
      big: `${data.totalOrders} Orders`,
      sub: `Total feast value ₹${data.totalSpent} · Badge: ${data.badge}`,
      emoji: '🎉',
      bg: 'linear-gradient(155deg, #1E1B4B 0%, #4C1D95 55%, #FC8019 100%)',
    },
    {
      kicker: 'YOUR TOP CRAVING',
      title: 'Most ordered dish',
      big: data.topDish,
      sub: `Favorite vibe: ${data.topCuisine} · Fastest drop: ${data.fastestDelivery}`,
      emoji: '🍛',
      bg: 'linear-gradient(155deg, #7C2D12 0%, #EA580C 60%, #F59E0B 100%)',
    },
    {
      kicker: 'SMART SAVER RECAP',
      title: 'You unlocked big deals',
      big: `₹${data.totalSaved} Saved`,
      sub: 'Across coupons, 99 Store free delivery & Free Cash rewards!',
      emoji: '💰',
      bg: 'linear-gradient(155deg, #064E3B 0%, #059669 65%, #34D399 100%)',
    },
    {
      kicker: 'NATIONWIDE TRENDS',
      title: 'How India Ordered',
      big: '142 / min',
      sub: 'Biryanis ordered every minute · Fastest Bolt order: 9 mins!',
      emoji: '🚀',
      bg: 'linear-gradient(155deg, #0F172A 0%, #1D4ED8 60%, #38BDF8 100%)',
    },
  ] : [];

  const cur = slides[slide];

  return (
    <div className="ov center-ov" onClick={onClose}>
      <div className="recap-card" style={{ background: cur?.bg || '#1E1B4B' }} role="dialog" aria-modal="true" aria-label="2026 Recap" onClick={e => e.stopPropagation()}>
        <div className="recap-bars">
          {[0, 1, 2, 3].map(i => <i key={i} className={i <= slide ? 'on' : ''} />)}
        </div>
        <button className="recap-close" onClick={onClose} aria-label="Close recap">✕</button>
        {!cur ? (
          <div className="recap-body"><p>Loading your 2026 recap…</p></div>
        ) : (
          <div className="recap-body">
            <span className="recap-kicker">{cur.kicker}</span>
            <div className="recap-emoji">{cur.emoji}</div>
            <p className="recap-title">{cur.title}</p>
            <div className="recap-big">{cur.big}</div>
            <p className="recap-sub">{cur.sub}</p>
            <div className="recap-nav">
              <button disabled={slide === 0} onClick={() => setSlide(s => Math.max(0, s - 1))}>← Prev</button>
              {slide < slides.length - 1 ? (
                <button className="primary" onClick={() => setSlide(s => s + 1)}>Next →</button>
              ) : (
                <button className="primary" onClick={onClose}>Done 🎉</button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WinRewardModal({ onClose }) {
  const { user, setUser, freeCash, notify } = useApp();
  const nav = useNavigate();
  const [spinning, setSpinning] = useState(false);
  const [prize, setPrize] = useState(null);
  const [err, setErr] = useState('');

  const spin = async () => {
    if (!user) {
      onClose();
      notify('Log in to spin & claim Free Cash!', 'info');
      return nav('/login');
    }
    setErr('');
    setSpinning(true);
    try {
      const [res] = await Promise.all([
        api('/rewards/spin', { method: 'POST' }),
        new Promise(r => setTimeout(r, 900)),
      ]);
      setPrize(res.prize);
      setUser(u => (u ? { ...u, freeCash: res.freeCash, freeCashHistory: res.history } : u));
      notify(`Awesome! ₹${res.prize} Free Cash added`, 'ok');
    } catch (e) {
      setErr(e.message);
    }
    setSpinning(false);
  };

  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet reward-sheet" role="dialog" aria-modal="true" aria-label="Win up to 1000 rupees" onClick={e => e.stopPropagation()}>
        <div className="row">
          <h3>🎁 Win up to ₹1000 Free Cash</h3>
          <button className="ib-sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="reward-balance">
          <span>Wallet Balance</span>
          <b>₹{freeCash}</b>
        </div>
        <div className={`reward-wheel ${spinning ? 'spinning' : ''}`}>
          <div className="rw-inner">
            <span>{prize ? `₹${prize}` : '₹'}</span>
            <small>{prize ? 'WON!' : spinning ? 'SPINNING…' : 'TAP SPIN'}</small>
          </div>
        </div>
        <p className="mu center">Use Free Cash directly in Cart on orders above ₹99.</p>
        {err && <p className="err center" role="alert">{err}</p>}
        <button className="btn btn-org" onClick={spin} disabled={spinning}>
          {spinning ? 'Unlocking prize…' : prize ? 'Spin again later' : 'Spin & Win Free Cash'}
        </button>
      </div>
    </div>
  );
}

function MenuDrawer({ onClose }) {
  const { user, freeCash, favorites, addresses, theme, setTheme, notifPerm, locationMode, setModal, logout } = useApp();
  const nav = useNavigate();

  const go = (to) => { onClose(); nav(to); };

  return (
    <div className="drawer-ov" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Quick menu" onClick={e => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="drawer-av">{(user?.name || 'G')[0].toUpperCase()}</div>
          <div>
            <b>{user ? user.name : 'Guest Explorer'}</b>
            <div className="mu">{user ? `+91 ${user.phone}` : 'Tap below to sign in'}</div>
          </div>
          <button className="ib-sm" onClick={onClose} aria-label="Close menu">✕</button>
        </div>

        <div className="drawer-stats">
          <div><b>₹{freeCash}</b><span>Free Cash</span></div>
          <div><b>{favorites.length}</b><span>Favorites</span></div>
          <div><b>{addresses.length}</b><span>Addresses</span></div>
        </div>

        <div className="drawer-links">
          <button onClick={() => go('/location')}><span>📍</span><span>Manage Addresses</span></button>
          <button onClick={() => go('/orders')}><span>🧾</span><span>Orders & Live Tracking</span></button>
          <button onClick={() => go('/reorder')}><span>↻</span><span>Reorder & Favorites</span></button>
          <button onClick={() => go('/train')}><span>🚆</span><span>Food on Train</span></button>
          <button onClick={() => go('/dineout')}><span>🍽️</span><span>Dineout Bookings</span></button>
          <button onClick={() => { onClose(); setModal('recap'); }}><span>✨</span><span>2026 Recap · How India Swiggyy&apos;d</span></button>
          <button onClick={() => { onClose(); setModal('reward'); }}><span>🎁</span><span>Win up to ₹1000</span></button>
          <button onClick={() => { onClose(); setModal('notif'); }}>
            <span>🔔</span>
            <span>Notifications</span>
            <em className="dw-pill">{notifPerm === true ? 'On' : notifPerm === false ? 'Off' : 'Ask'}</em>
          </button>
          <button onClick={() => { onClose(); setModal('location'); }}>
            <span>🧭</span>
            <span>Location Access</span>
            <em className="dw-pill">{locationMode || 'Ask'}</em>
          </button>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span>Appearance</span>
            <em className="dw-pill">{theme === 'dark' ? 'Dark' : 'Light'}</em>
          </button>
          <button onClick={() => go('/account')}><span>⚙️</span><span>Account & Settings</span></button>
        </div>

        {user ? (
          <button className="btn dg" onClick={() => { onClose(); logout(); nav('/login'); }}>Log out</button>
        ) : (
          <Link to="/login" className="btn btn-org" onClick={onClose}>Log in / Sign up</Link>
        )}
      </aside>
    </div>
  );
}

function VoiceSearchModal({ onClose }) {
  const { setVoiceQuery, notify } = useApp();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');

  const startMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setListening(true);
      setTimeout(() => {
        setHeard('Biryani');
        setListening(false);
      }, 1000);
      return;
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      setHeard(text);
      setListening(false);
    };
    rec.onerror = () => {
      setListening(false);
      notify('Could not hear microphone — tap a quick phrase below', 'info');
    };
    rec.onend = () => setListening(false);
    try { rec.start(); } catch { setListening(false); }
  };

  useEffect(() => { startMic(); }, []);

  const apply = (val) => {
    setVoiceQuery(val);
    notify(`Searching for "${val}"`, 'ok');
    onClose();
  };

  const QUICK = ['Biryani', 'Pizza', 'Masala Dosa', 'Paneer Roll', 'Ice Cream', 'Healthy Salad'];

  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet center" role="dialog" aria-modal="true" aria-label="Voice search" onClick={e => e.stopPropagation()}>
        <h3>{listening ? 'Listening… Speak now' : 'Try saying a dish'}</h3>
        <button className={`mic-orb ${listening ? 'pulse' : ''}`} onClick={startMic} aria-label="Start listening">
          🎙️
        </button>
        {heard ? (
          <div>
            <p>Heard: <b>&ldquo;{heard}&rdquo;</b></p>
            <button className="btn btn-org" onClick={() => apply(heard)}>Search &ldquo;{heard}&rdquo;</button>
          </div>
        ) : (
          <p className="mu">Tap a dish below or press the mic to retry.</p>
        )}
        <div className="chips center-chips">
          {QUICK.map(q => (
            <button key={q} className="chip" onClick={() => apply(q)}>{q}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RequestAddressModal({ onClose }) {
  const { notify, addAddress } = useApp();
  const link = `${window.location.origin}/location?req=${Math.random().toString(36).slice(2, 8)}`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); } catch {}
    notify('Share link copied! Send it on WhatsApp.', 'ok');
  };

  const mockReceive = async () => {
    await addAddress({
      label: 'Friend Pin',
      address: 'Flat 302, Green Park Residency, Gangapur Road',
      landmark: 'Opposite City Library',
      city: 'Nashik',
      pincode: '422013',
      isDefault: true,
    });
    onClose();
  };

  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Request address" onClick={e => e.stopPropagation()}>
        <div className="row">
          <h3>💬 Request Address</h3>
          <button className="ib-sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="mu">Ask a friend or family member to share their exact delivery pin via WhatsApp or link.</p>
        <div className="share-box">{link}</div>
        <div className="row2">
          <button className="btn gh" onClick={copy}>Copy Link</button>
          <a
            className="btn wa-btn"
            href={`https://wa.me/?text=${encodeURIComponent('Hi! Please share your delivery address pin on Swiggyy: ' + link)}`}
            target="_blank"
            rel="noreferrer"
          >
            Share on WhatsApp
          </a>
        </div>
        <button className="btn-link" onClick={mockReceive}>Simulate friend shared pin (Demo)</button>
      </div>
    </div>
  );
}

function LegalModal({ doc, onClose }) {
  const titles = {
    privacy: 'Privacy Policy',
    terms: 'Swiggyy Terms of Use',
    mart: 'BiteMart Terms of Use',
  };
  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={titles[doc] || 'Terms'} onClick={e => e.stopPropagation()}>
        <div className="row">
          <h3>{titles[doc] || 'Terms'}</h3>
          <button className="ib-sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="mu">
          Swiggyy is a full-stack demonstration web app using local JSON storage, demo OTP codes, and simulated delivery tracking. No real SMS, real payments, or third-party data sales occur.
        </p>
        <button className="btn btn-org" onClick={onClose}>Got it</button>
      </div>
    </div>
  );
}
