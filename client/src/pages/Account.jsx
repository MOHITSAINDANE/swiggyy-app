import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';

export default function Account() {
  const nav = useNavigate();
  const {
    user,
    setUser,
    freeCash,
    favorites,
    addresses,
    notifPerm,
    locationMode,
    theme,
    setTheme,
    setModal,
    logout,
    notify,
  } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setMsg('Name cannot be empty');
      return;
    }
    try {
      const u = await api('/me', { method: 'PUT', body: { name: trimmed } });
      setUser(u);
      setMsg('Profile saved');
      notify('Profile updated', 'ok');
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <div className="screen">
      <header className="simple-head">
        <button className="ib-plain" onClick={() => nav('/')} aria-label="Home">←</button>
        <h2>Account &amp; Preferences</h2>
      </header>
      <div className="pad-feed">
        <div className="box ord row2">
          <div className="drawer-av big">{(user?.name || 'G')[0].toUpperCase()}</div>
          <div>
            <b>{user ? user.name : 'Guest User'}</b>
            <div className="mu">{user ? `+91 ${user.phone}` : 'Log in to save wallet & orders'}</div>
          </div>
        </div>

        <div className="acc-stats">
          <button className="acc-stat" onClick={() => setModal('reward')}><b>₹{freeCash}</b><span>Free Cash</span></button>
          <Link className="acc-stat" to="/reorder"><b>{favorites.length}</b><span>Favorites</span></Link>
          <Link className="acc-stat" to="/location"><b>{addresses.length}</b><span>Addresses</span></Link>
        </div>

        {user && (
          <>
            <h3>Edit Profile</h3>
            <div className="row2">
              <input className="inp" value={name} onChange={e => setName(e.target.value)} aria-label="Your name" />
              <button className="chip on" onClick={save}>Save</button>
            </div>
            {msg && <p className="mu" role="status">{msg}</p>}

            {user.freeCashHistory?.length > 0 && (
              <>
                <h3>Free Cash History</h3>
                <div className="box">
                  {user.freeCashHistory.slice(0, 5).map(h => (
                    <div key={h.id} className="it">
                      <div>
                        <b>{h.label}</b>
                        <div className="mu">{new Date(h.ts).toLocaleDateString()}</div>
                      </div>
                      <b className={h.amount >= 0 ? 'off' : 'dg-txt'}>{h.amount >= 0 ? `+₹${h.amount}` : `−₹${Math.abs(h.amount)}`}</b>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        <h3>Quick Links</h3>
        <div className="box">
          <Link className="it btn-row" to="/orders">
            <div><b>Your Orders</b><div className="mu">Live tracking, bills &amp; 1-tap reorder</div></div>
            <span>›</span>
          </Link>
          <Link className="it btn-row" to="/dineout">
            <div><b>Dineout Reservations</b><div className="mu">Manage booked restaurant tables</div></div>
            <span>›</span>
          </Link>
        </div>

        <h3>App Settings</h3>
        <div className="box">
          <button className="it btn-row" onClick={() => setModal('notif')}>
            <div><b>Notifications</b><div className="mu">Order updates &amp; deal alerts</div></div>
            <span className="dw-pill">{notifPerm === true ? 'Allowed' : notifPerm === false ? 'Off' : 'Not set'}</span>
          </button>
          <button className="it btn-row" onClick={() => setModal('location')}>
            <div><b>Location Permission</b><div className="mu">Precise or Approximate access</div></div>
            <span className="dw-pill">{locationMode || 'Not set'}</span>
          </button>
          <button className="it btn-row" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            <div><b>Theme Mode</b><div className="mu">Switch light / dark appearance</div></div>
            <span className="dw-pill">{theme === 'dark' ? 'Dark 🌙' : 'Light ☀️'}</span>
          </button>
          <button className="it btn-row" onClick={() => setModal('recap')}>
            <div><b>2026 Recap · How India Swiggyy&apos;d</b><div className="mu">View your year in food story</div></div>
            <span>›</span>
          </button>
        </div>

        {user ? (
          <button className="btn dg" style={{ marginTop: 20 }} onClick={() => { logout(); nav('/login'); }}>
            Log out
          </button>
        ) : (
          <Link to="/login" className="btn btn-org" style={{ marginTop: 20 }}>Log in / Sign up</Link>
        )}
      </div>
    </div>
  );
}
