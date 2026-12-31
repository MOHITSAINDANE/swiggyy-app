import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { FoodVisual, VegIcon } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';
import { restaurants as localRestaurants } from '../data/catalog';

export default function Restaurant() {
  const { id } = useParams();
  const nav = useNavigate();
  const { favorites, toggleFavorite } = useApp();
  const localMatch = useMemo(() => localRestaurants.find(x => x.id === id) || null, [id]);
  const [r, setR] = useState(localMatch);
  const [vegOnly, setVegOnly] = useState(false);
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setErr('');
    setR(localRestaurants.find(x => x.id === id) || null);
    setCat('All');
    setQ('');
    api('/restaurants/' + id, { cacheTtl: 60000 })
      .then(d => { if (alive && d?.id) setR(d); })
      .catch(e => { if (alive && !localRestaurants.some(x => x.id === id)) setErr(e.message); });
    return () => { alive = false; };
  }, [id, reloadKey]);

  const categories = useMemo(() => {
    if (!r?.menu) return ['All'];
    return ['All', ...Array.from(new Set(r.menu.map(m => m.cat || 'Mains')))];
  }, [r]);

  const menu = useMemo(() => {
    if (!r?.menu) return [];
    const ql = q.trim().toLowerCase();
    return r.menu.filter(m =>
      (!vegOnly || m.veg) &&
      (cat === 'All' || (m.cat || 'Mains') === cat) &&
      (!ql || (m.name + ' ' + (m.desc || '')).toLowerCase().includes(ql))
    );
  }, [r, vegOnly, cat, q]);

  if (err) {
    return (
      <div className="screen">
        <header className="simple-head">
          <button className="ib-plain" onClick={() => nav(-1)} aria-label="Back">←</button>
          <h2>Restaurant</h2>
        </header>
        <div className="empty">
          <span aria-hidden="true">⚠️</span>
          <p className="err" role="alert">{err}</p>
          <button className="btn btn-org lnk" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
        </div>
      </div>
    );
  }
  if (!r) return <div className="pad skel-list"><div className="skel-card" /><div className="skel-card" /></div>;

  const fav = favorites.includes(r.id);

  return (
    <div className="screen rest-detail">
      <div className="rd-hero">
        <FoodVisual type={r.visual} size="lg" />
        <button className="ib-float left" onClick={() => nav(-1)} aria-label="Go back">←</button>
        <button
          className={`ib-float right ${fav ? 'fav-on' : ''}`}
          onClick={() => toggleFavorite(r.id)}
          aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}
        >
          {fav ? '♥' : '♡'}
        </button>
      </div>

      <div className="pad-feed">
        <div className="rd-info-card">
          <div className="row">
            <h2>{r.name}</h2>
            <span className="rt">★ {r.rating}</span>
          </div>
          <p className="mu">{r.cuisines.join(', ')} · {r.etaRange} · ₹{r.forTwo} for two ({r.reviewCount} ratings)</p>
          <div className="rd-offer">🏷️ {r.offer}</div>
          <div className="chips" style={{ paddingBottom: 0 }}>
            <button className={`chip ${vegOnly ? 'on' : ''}`} aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)}>Pure Veg Dishes</button>
            {r.isBolt && <span className="chip on-amber">⚡ Bolt 15 Min</span>}
            {r.isTrain && <span className="chip">🚆 Train Friendly</span>}
          </div>
        </div>

        <div className="mart-search" style={{ marginTop: 12 }}>
          <span aria-hidden="true">🔍</span>
          <input
            type="search"
            placeholder={`Search dishes in ${r.name}…`}
            aria-label="Search menu items"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          {q && <button className="sp-clear" onClick={() => setQ('')} aria-label="Clear">✕</button>}
        </div>

        {categories.length > 2 && (
          <div className="chips">
            {categories.map(c => (
              <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
        )}

        <h3>Menu ({menu.length})</h3>
        {!menu.length ? (
          <div className="empty compact">
            <span aria-hidden="true">🍽️</span>
            <p className="mu">No dishes match your filter.</p>
            <button className="btn lnk" onClick={() => { setVegOnly(false); setCat('All'); setQ(''); }}>Reset menu filter</button>
          </div>
        ) : (
          <div className="box">
            {menu.map(m => (
              <div className="it menu-it" key={m.id}>
                <div className="it-mid">
                  <div className="s99-title">
                    <VegIcon veg={m.veg} triangle={!m.veg} />
                    <b>{m.name}</b>
                    {m.is99 && <span className="mini-tag s99">99 Store</span>}
                  </div>
                  <div className="s99-price">
                    <b>₹{m.price}</b>
                    {m.mrp > m.price && <del>₹{m.mrp}</del>}
                    <span className="s99-rate">★ {m.rating} ({m.ratingCount})</span>
                  </div>
                  <p className="mu">{m.desc}</p>
                  <div className="macro-row">
                    <span>{m.calories} kcal</span>
                    <span className="prot">{m.protein}g protein</span>
                  </div>
                </div>
                <div className="menu-right">
                  <FoodVisual type={m.visual} size="xs" />
                  <div className="menu-step">
                    <ItemStepper rid={r.id} rname={r.name} item={m} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
