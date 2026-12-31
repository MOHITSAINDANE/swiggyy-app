import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { VerticalTabs } from '../components/VerticalTabs';
import { BrandMark, FoodVisual } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';
import { martCategories, martItems } from '../data/catalog';

export default function Mart() {
  const nav = useNavigate();
  const { activeAddress, setModal } = useApp();
  const [splash, setSplash] = useState(() => !sessionStorage.getItem('bd_mart_splash'));
  const [data, setData] = useState({ eta: 11, categories: martCategories, items: martItems });
  const [err, setErr] = useState('');
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Play brief BiteMart splash only once per session (eliminates repeat loading delays)
  useEffect(() => {
    if (!splash) return;
    sessionStorage.setItem('bd_mart_splash', '1');
    const t = setTimeout(() => setSplash(false), 650);
    return () => clearTimeout(t);
  }, [splash]);

  // Fetch full catalog once (cached) for 0ms instant category & search filtering
  useEffect(() => {
    let alive = true;
    api('/mart', { cacheTtl: 60000 })
      .then(d => { if (alive && d?.items?.length) { setData(d); setErr(''); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [reloadKey]);

  const items = useMemo(() => {
    if (!data?.items) return null;
    const ql = q.trim().toLowerCase();
    return data.items.filter(i =>
      (cat === 'all' || i.cat === cat) &&
      (!ql || i.name.toLowerCase().includes(ql) || i.cat.toLowerCase().includes(ql))
    );
  }, [data, cat, q]);

  return (
    <div className="screen mart-screen">
      <header className="top-bar light">
        <button className="loc-pill dark" onClick={() => nav('/location')}>
          <div className="loc-l1"><b>11 Mins</b> <span>›</span></div>
          <div className="loc-l2">To {activeAddress.label}: {activeAddress.address}</div>
        </button>
        <div className="top-right">
          <button className="recap-pill" onClick={() => setModal('recap')}>
            <span>2026 Recap</span>
            <span className="rp-dot">HI</span>
          </button>
          <button className="menu-circle light" onClick={() => setModal('menu')} aria-label="Open menu">☰</button>
        </div>
      </header>

      <VerticalTabs active="mart" />

      {splash ? (
        <button className="mart-splash" onClick={() => setSplash(false)} aria-label="Skip BiteMart splash">
          <BrandMark size={64} />
          <div className="mart-wordmark">bite<span>mart</span></div>
          <p className="mu">Groceries delivered in 11 mins ⚡</p>
        </button>
      ) : (
        <div className="mart-body">
          <div className="mart-search">
            <span aria-hidden="true">🔍</span>
            <input
              type="search"
              placeholder="Search milk, veggies, snacks, oil…"
              aria-label="Search groceries"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
            {q && <button className="sp-clear" onClick={() => setQ('')} aria-label="Clear search">✕</button>}
          </div>

          <div className="mart-banner">
            <div>
              <span className="mb-pill">FREE DELIVERY ₹99+</span>
              <h3>Fresh essentials in 11 mins</h3>
              <p>Farm produce, dairy, snacks &amp; pantry staples.</p>
            </div>
            <span className="mb-ico" aria-hidden="true">🧺</span>
          </div>

          <div className="chips">
            {data?.categories?.map(c => (
              <button
                key={c.id}
                className={`chip ${cat === c.id ? 'on-blue' : ''}`}
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>

          {err && (
            <div className="err-box" role="alert">
              <span>{err}</span>
              <button className="chip" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
            </div>
          )}

          {items && !items.length && (
            <div className="empty compact">
              <span aria-hidden="true">🧺</span>
              <h3>No groceries matched</h3>
              <button className="btn lnk" onClick={() => { setQ(''); setCat('all'); }}>Reset filters</button>
            </div>
          )}

          <div className="mart-grid">
            {items?.map(item => (
              <div key={item.id} className="mart-card">
                <div className="mc-art">
                  <FoodVisual type={item.visual} size="sm" />
                  <span className="mc-eta">⚡ {item.eta} MINS</span>
                </div>
                <div className="mc-info">
                  <b className="mc-name">{item.name}</b>
                  <span className="mu">{item.unit}</span>
                  <div className="row mc-foot">
                    <div>
                      <b>₹{item.price}</b>
                      <del className="mc-mrp">₹{item.mrp}</del>
                    </div>
                    <ItemStepper rid="bitemart" rname="BiteMart Express" vertical="mart" item={item} compact />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {!data && !err && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
        </div>
      )}
    </div>
  );
}
