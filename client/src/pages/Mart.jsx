import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { VerticalTabs } from '../components/VerticalTabs';
import { BrandMark, FoodVisual } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';

export default function Mart() {
  const nav = useNavigate();
  const { activeAddress, setModal } = useApp();
  const [splash, setSplash] = useState(true);
  const [data, setData] = useState(null);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');

  // Screenshot 9: Crisp BiteMart splash transition, then live 11-min grocery store
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 950);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/mart?cat=${cat}&q=${encodeURIComponent(q)}`).then(setData).catch(() => {});
    }, 150);
    return () => clearTimeout(t);
  }, [cat, q]);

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
              value={q}
              onChange={e => setQ(e.target.value)}
            />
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
                onClick={() => setCat(c.id)}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>

          <div className="mart-grid">
            {data?.items?.map(item => (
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
          {!data && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
        </div>
      )}
    </div>
  );
}
