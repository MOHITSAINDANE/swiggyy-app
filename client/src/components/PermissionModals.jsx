import { useState } from 'react';
import { useApp } from '../store';

export function LocationPermissionModal({ onDone }) {
  const { updatePrefs, notify } = useApp();
  const [accuracy, setAccuracy] = useState('precise');
  const [showInfo, setShowInfo] = useState(false);

  const choose = async (choice) => {
    const mode = choice === 'deny' ? 'denied' : choice === 'once' ? 'once' : accuracy;
    await updatePrefs({ locationMode: mode });
    if (choice !== 'deny' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => notify(`Location enabled (${accuracy})`, 'ok'),
        () => notify(`Demo location set (${accuracy})`, 'info'),
        { timeout: 2500 }
      );
    } else if (choice === 'deny') {
      notify('Location permission denied — pick an address manually', 'info');
    } else {
      notify(`Location enabled (${mode})`, 'ok');
    }
    onDone(mode);
  };

  return (
    <div className="perm-ov" role="presentation">
      <div className="perm-sheet" role="dialog" aria-modal="true" aria-label="Location permission">
        <div className="perm-ico" aria-hidden="true">📍</div>
        <h3>Allow <b>Swiggyy</b> to access this device&apos;s location?</h3>

        <button className="perm-privacy" onClick={() => setShowInfo(v => !v)}>
          <span aria-hidden="true">🛡️</span>
          <span>This app stated that it may share location data with third parties</span>
          <span aria-hidden="true">{showInfo ? '⌄' : '›'}</span>
        </button>
        {showInfo && (
          <p className="perm-info">
            In this demo, location is used only to show nearby restaurants, calculate delivery ETA, and prefill your saved address. No real third-party tracking occurs.
          </p>
        )}

        <div className="perm-maps">
          <button
            className={`perm-map-card ${accuracy === 'precise' ? 'on' : ''}`}
            onClick={() => setAccuracy('precise')}
            aria-pressed={accuracy === 'precise'}
          >
            <div className="pm-circle pm-precise" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <rect width="100" height="100" fill="#2b2f36" />
                <path d="M0 20 L100 35 M0 55 L100 48 M0 80 L100 72 M22 0 L35 100 M55 0 L62 100 M82 0 L75 100" stroke="#4b5563" strokeWidth="1.5" />
                <path d="M10 0 L90 100 M95 0 L15 100" stroke="#6b7280" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx="50" cy="48" r="14" fill="rgba(96,165,250,0.28)" />
                <path d="M50 31c-6 0-11 5-11 11 0 8 11 19 11 19s11-11 11-19c0-6-5-11-11-11z" fill="#60A5FA" />
                <circle cx="50" cy="42" r="4" fill="#1e3a8a" />
              </svg>
            </div>
            <span>Precise</span>
          </button>

          <button
            className={`perm-map-card ${accuracy === 'approximate' ? 'on' : ''}`}
            onClick={() => setAccuracy('approximate')}
            aria-pressed={accuracy === 'approximate'}
          >
            <div className="pm-circle pm-approx" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <rect width="100" height="100" fill="#1f2937" />
                <path d="M0 30 Q45 10 100 45 M0 70 Q55 50 100 80 M35 0 Q42 50 28 100 M72 0 Q60 45 80 100" stroke="#fde047" strokeWidth="2.4" fill="none" />
                <path d="M15 0 L65 100 M85 0 L45 100" stroke="#9ca3af" strokeWidth="1.1" />
                <circle cx="62" cy="36" r="5" fill="#2563EB" />
                <circle cx="28" cy="60" r="5" fill="#2563EB" />
              </svg>
            </div>
            <span>Approximate</span>
          </button>
        </div>

        <div className="perm-actions">
          <button onClick={() => choose('always')}>While using the app</button>
          <button onClick={() => choose('once')}>Only this time</button>
          <button className="muted" onClick={() => choose('deny')}>Don&apos;t allow</button>
        </div>
      </div>
    </div>
  );
}

export function NotificationPermissionModal({ onDone }) {
  const { updatePrefs, notify } = useApp();

  const choose = async (allow) => {
    await updatePrefs({ notifications: allow });
    if (allow && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch {}
    }
    notify(allow ? 'Order & deal notifications turned on' : 'Notifications skipped (change anytime in Account)', allow ? 'ok' : 'info');
    onDone(allow);
  };

  return (
    <div className="perm-ov" role="presentation">
      <div className="perm-sheet compact" role="dialog" aria-modal="true" aria-label="Notification permission">
        <div className="perm-ico" aria-hidden="true">🔔</div>
        <h3>Allow <b>Swiggyy</b> to send you notifications?</h3>
        <div className="perm-actions">
          <button onClick={() => choose(true)}>Allow</button>
          <button className="muted" onClick={() => choose(false)}>Don&apos;t allow</button>
        </div>
      </div>
    </div>
  );
}
