import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { FoodVisual, VegIcon } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';
import { get99Items, getEatRightItems, restaurantSummaries, trainStations } from '../data/catalog';

export function Store99() {
  const nav = useNavigate();
  const [allItems, setAllItems] = useState(() => get99Items());
  const [veg, setVeg] = useState(false);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    api('/99store', { cacheTtl: 60000 })
      .then(d => { if (alive && Array.isArray(d) && d.length) { setAllItems(d); setErr(''); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [reloadKey]);

  const items = useMemo(() => {
    if (!allItems) return null;
    const ql = q.trim().toLowerCase();
    return allItems.filter(i =>
      (!veg || i.veg) &&
      (!ql || (i.name + ' ' + i.rname).toLowerCase().includes(ql))
    );
  }, [allItems, veg, q]);

  return (
    <div className="screen s99-page">
      <div className="s99-page-hero">
        <button className="ib-plain light" onClick={() => nav(-1)} aria-label="Back">←</button>
        <div>
          <div className="s99-logo big"><span>99</span> store</div>
          <p>Meals at ₹99 or less + <b>FREE Delivery</b> when cart has 99 Store items!</p>
        </div>
      </div>

      <div className="pad-feed">
        <div className="mart-search">
          <span aria-hidden="true">🔍</span>
          <input type="search" placeholder="Search ₹99 dishes or restaurants…" aria-label="Search 99 Store" value={q} onChange={e => setQ(e.target.value)} />
          {q && <button className="sp-clear" onClick={() => setQ('')} aria-label="Clear">✕</button>}
        </div>

        <div className="chips">
          <button className={`chip ${veg ? 'on' : ''}`} aria-pressed={veg} onClick={() => setVeg(!veg)}>Pure Veg Only</button>
          <span className="chip on-blue">₹0 Delivery Fee</span>
        </div>

        {err && (
          <div className="err-box" role="alert">
            <span>{err}</span>
            <button className="chip" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
          </div>
        )}

        {items && !items.length && (
          <div className="empty compact">
            <span aria-hidden="true">99</span>
            <p className="mu">No dishes match your filter.</p>
            <button className="btn lnk" onClick={() => { setQ(''); setVeg(false); }}>Reset filters</button>
          </div>
        )}

        <div className="s99-grid">
          {items?.map(item => (
            <div key={item.id} className="s99-grid-card">
              <div className="s99-pic">
                <FoodVisual type={item.visual} size="sm" />
                <div className="s99-add">
                  <ItemStepper rid={item.rid} rname={item.rname} item={item} compact />
                </div>
              </div>
              <div className="s99-info">
                <div className="s99-title">
                  <VegIcon veg={item.veg} triangle={!item.veg} />
                  <span className="trunc">{item.name}</span>
                </div>
                <div className="s99-price">
                  <del>₹{item.mrp}</del>
                  <mark>₹{item.price}</mark>
                </div>
                <div className="s99-rate">★ {item.rating} ({item.ratingCount})</div>
                <div className="mu trunc">{item.rname} · {item.etaRange}</div>
              </div>
            </div>
          ))}
        </div>
        {!items && !err && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
      </div>
    </div>
  );
}

export function Bolt() {
  const nav = useNavigate();
  const { favorites, toggleFavorite, vegOnly, setVegOnly } = useApp();
  const [allList, setAllList] = useState(() => restaurantSummaries.filter(r => r.isBolt).sort((a, b) => a.eta - b.eta));
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    api('/restaurants?tab=bolt&filter=fast', { cacheTtl: 60000 })
      .then(d => { if (alive && Array.isArray(d) && d.length) { setAllList(d); setErr(''); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [reloadKey]);

  const list = useMemo(() => {
    if (!allList) return null;
    const ql = q.trim().toLowerCase();
    return allList.filter(r =>
      (!vegOnly || r.veg || r.vegCount > 0) &&
      (!ql || (r.name + ' ' + r.cuisines.join(' ')).toLowerCase().includes(ql))
    );
  }, [allList, vegOnly, q]);

  return (
    <div className="screen bolt-page">
      <div className="bolt-hero">
        <button className="ib-plain light" onClick={() => nav(-1)} aria-label="Back">←</button>
        <div>
          <span className="bolt-pill">⚡ 15 MIN EXPRESS</span>
          <h2>Bolt Fast Delivery</h2>
          <p>Hot meals prepared &amp; delivered in 15 mins flat.</p>
        </div>
      </div>

      <div className="pad-feed">
        <div className="mart-search">
          <span aria-hidden="true">🔍</span>
          <input type="search" placeholder="Search fast delivery kitchens…" aria-label="Search Bolt restaurants" value={q} onChange={e => setQ(e.target.value)} />
          {q && <button className="sp-clear" onClick={() => setQ('')} aria-label="Clear">✕</button>}
        </div>
        <div className="chips">
          <button className={`chip ${vegOnly ? 'on' : ''}`} aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)}>Pure Veg</button>
          <span className="chip on-amber">Use BOLT40 · 40% OFF</span>
        </div>

        {err && (
          <div className="err-box" role="alert">
            <span>{err}</span>
            <button className="chip" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
          </div>
        )}

        <div className="rest-grid">
          {list?.map(r => (
            <div key={r.id} className="rest-card">
              <Link to={`/restaurant/${r.id}`} className="rest-card-link">
                <div className="rc-art">
                  <FoodVisual type={r.visual} size="sm" />
                  <span className="rc-offer">⚡ {r.eta} MIN</span>
                </div>
                <div className="rc-body">
                  <div className="row"><b>{r.name}</b><span className="rt">★ {r.rating}</span></div>
                  <div className="mu">{r.etaRange} · ₹{r.forTwo} for two</div>
                  <div className="off">{r.offer}</div>
                </div>
              </Link>
              <button className={`fav-inline ${favorites.includes(r.id) ? 'on' : ''}`} onClick={() => toggleFavorite(r.id)}>
                {favorites.includes(r.id) ? '♥' : '♡'}
              </button>
            </div>
          ))}
        </div>
        {!list && !err && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
      </div>
    </div>
  );
}

export function EatRight() {
  const nav = useNavigate();
  const [maxCal, setMaxCal] = useState(600);
  const [veg, setVeg] = useState(false);
  const [allItems, setAllItems] = useState(() => getEatRightItems());
  const [err, setErr] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    api('/eatright?maxCal=999', { cacheTtl: 60000 })
      .then(d => { if (alive && Array.isArray(d) && d.length) { setAllItems(d); setErr(''); } })
      .catch(() => {});
    return () => { alive = false; };
  }, [reloadKey]);

  const items = useMemo(() => {
    if (!allItems) return null;
    return allItems.filter(i => i.calories <= maxCal && (!veg || i.veg));
  }, [allItems, maxCal, veg]);

  return (
    <div className="screen er-page">
      <div className="er-hero">
        <button className="ib-plain light" onClick={() => nav(-1)} aria-label="Back">←</button>
        <div>
          <span className="er-pill">💚 EATRIGHT</span>
          <h2>High-Protein &amp; Smart Meals</h2>
          <p>Curated dishes with calories &amp; protein macros.</p>
        </div>
      </div>

      <div className="pad-feed">
        <div className="chips">
          {[350, 450, 600, 999].map(c => (
            <button key={c} className={`chip ${maxCal === c ? 'on' : ''}`} onClick={() => setMaxCal(c)}>
              {c === 999 ? 'All Calories' : `≤ ${c} kcal`}
            </button>
          ))}
          <button className={`chip ${veg ? 'on' : ''}`} onClick={() => setVeg(!veg)}>Veg Only</button>
        </div>

        {err && (
          <div className="err-box" role="alert">
            <span>{err}</span>
            <button className="chip" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
          </div>
        )}
        {!items && !err && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}

        {items && !items.length && (
          <div className="empty compact">
            <span aria-hidden="true">🥗</span>
            <p className="mu">No dishes under {maxCal} kcal.</p>
            <button className="btn lnk" onClick={() => { setMaxCal(999); setVeg(false); }}>Show all meals</button>
          </div>
        )}

        {items && items.length > 0 && (
          <div className="box">
            {items.map(item => (
              <div key={item.id} className="it">
                <div className="it-thumb">
                  <FoodVisual type={item.visual} size="xs" />
                </div>
                <div className="it-mid">
                  <div className="s99-title">
                    <VegIcon veg={item.veg} triangle={!item.veg} />
                    <b>{item.name}</b>
                  </div>
                  <div className="mu">{item.rname} · ₹{item.price}</div>
                  <div className="macro-row">
                    <span>{item.calories} kcal</span>
                    <span className="prot">{item.protein}g protein</span>
                  </div>
                </div>
                <ItemStepper rid={item.rid} rname={item.rname} item={item} compact />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function Reorder() {
  const nav = useNavigate();
  const { user, favorites, toggleFavorite, replaceCartBulk, ordersCache, notify } = useApp();
  const [orders, setOrders] = useState(() => ordersCache || []);
  const [allRest, setAllRest] = useState(restaurantSummaries);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/restaurants', { cacheTtl: 60000 }).then(d => { if (Array.isArray(d) && d.length) setAllRest(d); }).catch(() => {});
    if (user) {
      api('/orders')
        .then(d => {
          const map = new Map();
          (ordersCache || []).forEach(o => map.set(o.id, o));
          (d || []).forEach(o => map.set(o.id, o));
          setOrders(Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
        })
        .catch(() => setOrders(ordersCache || []));
    } else {
      setOrders([]);
    }
  }, [user, ordersCache]);

  const favRests = useMemo(() => allRest.filter(r => favorites.includes(r.id)), [allRest, favorites]);

  const doReorder = async (orderId) => {
    const fallback = (orders || []).find(o => o.id === orderId);
    try {
      const data = await api(`/orders/${orderId}/reorder`, { method: 'POST' });
      replaceCartBulk(data.rid, data.rname, data.vertical, data.items);
      notify(`Loaded ${data.items.length} item(s) into cart`, 'ok');
      nav('/cart');
    } catch {
      if (fallback?.lines?.length) {
        replaceCartBulk(fallback.rid, fallback.rname || 'Swiggyy', fallback.vertical || 'food', fallback.lines);
        notify(`Loaded ${fallback.lines.length} item(s) into cart`, 'ok');
        nav('/cart');
      } else {
        notify('Could not reorder this item right now', 'err');
      }
    }
  };

  return (
    <div className="screen">
      <header className="simple-head">
        <button className="ib-plain" onClick={() => nav(-1)} aria-label="Back">←</button>
        <h2>Reorder &amp; Favorites</h2>
      </header>
      <div className="pad-feed">
        {!user && (
          <div className="box ord center">
            <p className="mu">Log in to reorder from your past Swiggyy orders.</p>
            <Link to="/login" state={{ next: '/reorder' }} className="btn btn-org lnk">Log in</Link>
          </div>
        )}

        {err && <p className="err" role="alert">{err}</p>}

        {user && (
          <section>
            <h3>Past Orders</h3>
            {!orders && <div className="skel-list"><div className="skel-card" /></div>}
            {orders && !orders.length && <p className="mu">No orders yet. Try a tasty meal from Food!</p>}
            {orders?.slice(0, 6).map(o => (
              <div key={o.id} className="box ord">
                <div className="row">
                  <b>{o.rname || o.id}</b>
                  <b>₹{o.total}</b>
                </div>
                <div className="mu">{o.lines.map(l => `${l.name} × ${l.qty}`).join(', ')}</div>
                <div className="row" style={{ marginTop: 10 }}>
                  <Link to={'/orders/' + o.id} className="clear-link">View details</Link>
                  <button className="reorder-pill" onClick={() => doReorder(o.id)}>↻ Reorder</button>
                </div>
              </div>
            ))}
          </section>
        )}

        <section style={{ marginTop: 18 }}>
          <h3>Saved Favorites ({favRests.length})</h3>
          {!favRests.length && <p className="mu">Tap the heart icon on any restaurant to save it here.</p>}
          {favRests.map(r => (
            <div key={r.id} className="rest-card">
              <Link to={`/restaurant/${r.id}`} className="rest-card-link">
                <div className="rc-art"><FoodVisual type={r.visual} size="xs" /></div>
                <div className="rc-body">
                  <b>{r.name}</b>
                  <span className="mu">★ {r.rating} · {r.etaRange}</span>
                </div>
              </Link>
              <button className="fav-inline on" onClick={() => toggleFavorite(r.id)}>♥</button>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export function FoodOnTrain() {
  const nav = useNavigate();
  const { setTrainContext, trainContext, notify } = useApp();
  const [stations, setStations] = useState(trainStations);
  const [list, setList] = useState(() => restaurantSummaries.filter(r => r.isTrain));
  const [pnr, setPnr] = useState(trainContext?.pnr || '');
  const [coach, setCoach] = useState(trainContext?.coach || 'B4 / 32');
  const [stationCode, setStationCode] = useState(trainContext?.stationCode || 'NK');
  const [pnrErr, setPnrErr] = useState('');

  useEffect(() => {
    api('/train/stations', { cacheTtl: 120000 }).then(d => { if (Array.isArray(d) && d.length) setStations(d); }).catch(() => {});
    api('/restaurants?tab=train', { cacheTtl: 60000 }).then(d => { if (Array.isArray(d) && d.length) setList(d); }).catch(() => {});
  }, []);

  const applyTrain = (e) => {
    e.preventDefault();
    const cleaned = pnr.trim();
    if (cleaned && !/^\d{10}$/.test(cleaned)) {
      return setPnrErr('Enter a valid 10-digit PNR number (or leave blank for demo PNR)');
    }
    setPnrErr('');
    const st = stations.find(s => s.code === stationCode);
    setTrainContext({ pnr: cleaned || '2845123490', coach: coach.trim() || 'B4 / 32', stationCode, stationName: st?.name || 'Nashik Road' });
    notify(`Train delivery set for ${st?.name || 'Nashik Road'} (${coach})`, 'ok');
  };

  return (
    <div className="screen">
      <div className="train-hero">
        <button className="ib-plain light" onClick={() => nav(-1)} aria-label="Back">←</button>
        <div>
          <span className="train-pill">🚆 FOOD ON TRAIN</span>
          <h2>Hot Meals at Your Seat</h2>
          <p>Fresh restaurant delivery right to your train berth.</p>
        </div>
      </div>

      <div className="pad-feed">
        <form className="box ord" onSubmit={applyTrain}>
          <label>PNR Number (10 digits)
            <input className="inp" maxLength={10} inputMode="numeric" placeholder="e.g. 2845123490" value={pnr} onChange={e => { setPnr(e.target.value.replace(/\D/g, '')); setPnrErr(''); }} />
          </label>
          {pnrErr && <p className="err" role="alert">{pnrErr}</p>}
          <div className="row2">
            <label style={{ flex: 1 }}>Station
              <select className="inp" value={stationCode} onChange={e => setStationCode(e.target.value)}>
                {stations.map(s => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}
              </select>
            </label>
            <label style={{ width: 120 }}>Coach / Seat
              <input className="inp" value={coach} onChange={e => setCoach(e.target.value)} placeholder="B4 / 32" />
            </label>
          </div>
          <button className="btn btn-org">Save Train Seat Info</button>
        </form>

        {trainContext && (
          <div className="pill-banner row">
            <span>🚆 <b>{trainContext.stationName}</b> · Coach {trainContext.coach} (PNR {trainContext.pnr})</span>
            <button className="clear-link" onClick={() => { setTrainContext(null); notify('Switched back to home delivery', 'info'); }}>Clear</button>
          </div>
        )}

        <h3>Restaurants Delivering to Station</h3>
        {!list && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
        <div className="rest-grid">
          {list?.map(r => (
            <Link key={r.id} to={`/restaurant/${r.id}`} className="rest-card">
              <div className="rest-card-link">
                <div className="rc-art"><FoodVisual type={r.visual} size="xs" /></div>
                <div className="rc-body">
                  <div className="row"><b>{r.name}</b><span className="rt">★ {r.rating}</span></div>
                  <div className="mu">Train packed · {r.etaRange}</div>
                  <div className="off">{r.offer}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
