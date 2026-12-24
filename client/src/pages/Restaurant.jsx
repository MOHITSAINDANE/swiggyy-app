import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { FoodVisual, VegIcon } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';

export default function Restaurant() {
  const { id } = useParams();
  const nav = useNavigate();
  const { favorites, toggleFavorite } = useApp();
  const [r, setR] = useState(null);
  const [vegOnly, setVegOnly] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/restaurants/' + id).then(setR).catch(e => setErr(e.message));
  }, [id]);

  if (err) return <p className="pad err" role="alert">{err}</p>;
  if (!r) return <div className="pad skel-list"><div className="skel-card" /><div className="skel-card" /></div>;

  const fav = favorites.includes(r.id);
  const menu = r.menu.filter(m => !vegOnly || m.veg);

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
            <button className={`chip ${vegOnly ? 'on' : ''}`} onClick={() => setVegOnly(!vegOnly)}>Pure Veg Dishes</button>
            {r.isBolt && <span className="chip on-amber">⚡ Bolt 15 Min</span>}
            {r.isTrain && <span className="chip">🚆 Train Friendly</span>}
          </div>
        </div>

        <h3>Menu ({menu.length})</h3>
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
      </div>
    </div>
  );
}
