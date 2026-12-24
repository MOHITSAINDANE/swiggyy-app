import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { FoodVisual, VegIcon } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';

export function Store99() {
  const nav = useNavigate();
  const [items, setItems] = useState(null);
  const [veg, setVeg] = useState(false);

  useEffect(() => {
    api(`/99store?veg=${veg ? 1 : 0}`).then(setItems).catch(() => {});
  }, [veg]);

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
        <div className="chips">
          <button className={`chip ${veg ? 'on' : ''}`} onClick={() => setVeg(!veg)}>Pure Veg Only</button>
          <span className="chip on-blue">₹0 Delivery Fee</span>
        </div>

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
        {!items && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
      </div>
    </div>
  );
}

export function Bolt() {
  const nav = useNavigate();
  const { favorites, toggleFavorite, vegOnly } = useApp();
  const [list, setList] = useState(null);

  useEffect(() => {
    api(`/restaurants?tab=bolt&filter=fast&veg=${vegOnly ? 1 : 0}`).then(setList).catch(() => {});
  }, [vegOnly]);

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
        {!list && <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>}
      </div>
    </div>
  );
}

export function EatRight() {
  const nav = useNavigate();
  const [maxCal, setMaxCal] = useState(600);
  const [items, setItems] = useState(null);

  useEffect(() => {
    api(`/eatright?maxCal=${maxCal}`).then(setItems).catch(() => {});
  }, [maxCal]);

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
        </div>

        <div className="box">
          {items?.map(item => (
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
      </div>
    </div>
  );
}

export function Reorder() {
  const nav = useNavigate();
  const { user, favorites, toggleFavorite, replaceCartBulk, notify } = useApp();
  const [orders, setOrders] = useState([]);
  const [allRest, setAllRest] = useState([]);

  useEffect(() => {
    api('/restaurants').then(setAllRest).catch(() => {});
    if (user) api('/orders').then(setOrders).catch(() => {});
  }, [user]);

  const favRests = allRest.filter(r => favorites.includes(r.id));

  const doReorder = async (orderId) => {
    try {
      const data = await api(`/orders/${orderId}/reorder`, { method: 'POST' });
      replaceCartBulk(data.rid, data.rname, data.vertical, data.items);
      notify(`Loaded ${data.items.length} item(s) into cart`, 'ok');
      nav('/cart');
    } catch (e) {
      notify(e.message, 'err');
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
            <Link to="/login" className="btn btn-org lnk">Log in</Link>
          </div>
        )}

        {user && (
          <section>
            <h3>Past Orders</h3>
            {!orders.length && <p className="mu">No orders yet. Try a tasty meal from Food!</p>}
            {orders.slice(0, 6).map(o => (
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
  const [stations, setStations] = useState([]);
  const [list, setList] = useState([]);
  const [pnr, setPnr] = useState(trainContext?.pnr || '');
  const [coach, setCoach] = useState(trainContext?.coach || 'B4 / 32');
  const [stationCode, setStationCode] = useState(trainContext?.stationCode || 'NK');

  useEffect(() => {
    api('/train/stations').then(setStations).catch(() => {});
    api('/restaurants?tab=train').then(setList).catch(() => {});
  }, []);

  const applyTrain = (e) => {
    e.preventDefault();
    const st = stations.find(s => s.code === stationCode);
    setTrainContext({ pnr: pnr.trim() || '2845123490', coach, stationCode, stationName: st?.name || 'Nashik Road' });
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
            <input className="inp" maxLength={10} inputMode="numeric" placeholder="e.g. 2845123490" value={pnr} onChange={e => setPnr(e.target.value.replace(/\D/g, ''))} />
          </label>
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
          <div className="pill-banner">
            🚆 Delivering to <b>{trainContext.stationName}</b> · Coach {trainContext.coach} (PNR {trainContext.pnr})
          </div>
        )}

        <h3>Restaurants Delivering to Station</h3>
        {list.map(r => (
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
  );
}
