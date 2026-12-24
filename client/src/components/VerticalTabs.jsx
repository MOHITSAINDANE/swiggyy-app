import { useNavigate } from 'react-router-dom';

const TABS = [
  { id: 'food', label: 'Food', path: '/', icon: '🍔', badge: null },
  { id: 'mart', label: 'BiteMart', path: '/mart', icon: '🧺', badge: '11 Mins' },
  { id: 'dineout', label: 'Dineout', path: '/dineout', icon: '🍽️', badge: null },
];

export function VerticalTabs({ active = 'food', dark = false, onSelect }) {
  const nav = useNavigate();
  const handle = (tab) => {
    if (onSelect) onSelect(tab);
    else nav(tab.path);
  };

  return (
    <div className={`vtabs ${dark ? 'vtabs-dark' : 'vtabs-light'}`} role="tablist" aria-label="App verticals">
      {TABS.map(t => {
        const isOn = active === t.id;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={isOn}
            className={`vtab ${isOn ? 'on' : ''}`}
            onClick={() => handle(t)}
          >
            <div className="vtab-art" aria-hidden="true">
              <span className="vtab-emoji">{t.icon}</span>
              {t.badge && <span className="vtab-pill">{t.badge}</span>}
            </div>
            <span className="vtab-lbl">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
