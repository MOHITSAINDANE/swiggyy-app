import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { useCountdown } from '../hooks/useCountdown';

const ST = ['Confirmed', 'Preparing', 'Picked up', 'On the way', 'Delivered'];
const ST_SUB = [
  'Order received by restaurant',
  'Chef is freshly cooking your meal',
  'Rider picked up your order',
  'Heading straight to your location',
  'Dropped safely at your doorstep',
];
const QUICK_CHATS = [
  'Please leave at the gate',
  'Call me on arrival',
  'Please do not ring the bell',
  'Carry extra tissues / spoons',
];
const RATE_TAGS = ['Hot & Fresh', 'On Time', 'Great Packaging', 'Friendly Rider', 'Tasty Food'];

// Bezier anchor coordinates along the SVG route path (viewBox 0 0 360 156)
const ROUTE_PTS = [
  { x: 46, y: 112 },   // Confirmed (restaurant)
  { x: 108, y: 84 },   // Preparing
  { x: 178, y: 92 },   // Picked up
  { x: 252, y: 54 },   // On the way
  { x: 314, y: 48 },   // Delivered (home)
];

const calcStatus = o => (o.cancelled ? -1 : Math.min(4, Math.floor((Date.now() - (o.createdAt || Date.now())) / 6000)));
const statusLabel = o => (o.status < 0 ? 'Cancelled' : ST[o.status] || 'Confirmed');
const pinFor = id => {
  const s = String(id || '1234');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9000;
  return String(1000 + Math.abs(h));
};
const fmtTime = ts => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function readRating(id) {
  try { return JSON.parse(localStorage.getItem('bd_rate_' + id) || 'null'); } catch { return null; }
}

export default function Orders() {
  const nav = useNavigate();
  const { user, replaceCartBulk, ordersCache, mergeServerOrders, notify } = useApp();
  const [list, setList] = useState(() => (user ? (ordersCache || []).map(o => ({ ...o, status: calcStatus(o) })) : null));
  const [err, setErr] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    api('/orders')
      .then(d => {
        if (!alive) return;
        mergeServerOrders(d || []);
        const map = new Map();
        (ordersCache || []).forEach(o => map.set(o.id, { ...o, status: calcStatus(o) }));
        (d || []).forEach(o => map.set(o.id, o));
        setList(Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
        setErr('');
      })
      .catch(() => {
        if (!alive) return;
        setList((ordersCache || []).map(o => ({ ...o, status: calcStatus(o) })));
      });
    return () => { alive = false; };
  }, [user, reloadKey]);

  const reorder = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    const fallback = (list || []).find(o => o.id === id);
    try {
      const data = await api(`/orders/${id}/reorder`, { method: 'POST' });
      replaceCartBulk(data.rid, data.rname, data.vertical, data.items);
      notify('Order items added to cart', 'ok');
      nav('/cart');
    } catch {
      if (fallback?.lines?.length) {
        replaceCartBulk(fallback.rid, fallback.rname || 'Swiggyy', fallback.vertical || 'food', fallback.lines);
        notify('Order items added to cart', 'ok');
        nav('/cart');
      } else {
        notify('Could not reorder this item right now', 'err');
      }
    }
  };

  return (
    <div className="screen">
      <header className="simple-head">
        <button className="ib-plain" onClick={() => nav('/')} aria-label="Home">←</button>
        <h2>Your Orders</h2>
      </header>
      <div className="pad-feed">
        {!user && (
          <div className="empty">
            <span aria-hidden="true">🧾</span>
            <h3>Log in to view orders</h3>
            <Link to="/login" state={{ next: '/orders' }} className="btn btn-org lnk">Log in</Link>
          </div>
        )}
        {err && (
          <div className="err-box" role="alert">
            <span>{err}</span>
            <button className="chip" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
          </div>
        )}
        {user && !list && !err && (
          <div className="skel-list"><div className="skel-card" /><div className="skel-card" /></div>
        )}
        {user && list && !list.length && (
          <div className="empty">
            <span aria-hidden="true">🧾</span>
            <h3>No orders yet</h3>
            <Link to="/" className="btn btn-org lnk">Order food</Link>
          </div>
        )}
        {list?.map(o => (
          <Link key={o.id} to={'/orders/' + o.id} className="box ord">
            <div className="row">
              <b>{o.rname || o.id}</b>
              <b>₹{o.total}</b>
            </div>
            <div className="mu">
              {o.id} · {new Date(o.createdAt).toLocaleString()}
            </div>
            <div className="mu" style={{ marginTop: 4 }}>
              {o.lines.map(l => `${l.name} × ${l.qty}`).join(', ')}
            </div>
            <div className="row" style={{ marginTop: 10 }}>
              <span className={`tag ${o.status < 0 ? 'tag-dg' : o.status === 4 ? 'tag-ok' : ''}`}>{statusLabel(o)}</span>
              <button className="reorder-pill" onClick={(e) => reorder(e, o.id)}>↻ Reorder</button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function Track() {
  const { id } = useParams();
  const nav = useNavigate();
  const { replaceCartBulk, ordersCache, saveOrderLocal, markOrderCancelledLocal, notify } = useApp();
  const cachedOrder = (ordersCache || []).find(x => x.id === id) || null;
  const [o, setO] = useState(() => (cachedOrder ? { ...cachedOrder, status: calcStatus(cachedOrder) } : null));
  const [err, setErr] = useState('');
  const [busyCancel, setBusyCancel] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSent, setChatSent] = useState([]);
  const [callOpen, setCallOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [rating, setRating] = useState(() => readRating(id));
  const [stars, setStars] = useState(0);
  const [pickedTags, setPickedTags] = useState([]);

  const prevStatusRef = useRef(null);
  const timerRef = useRef(null);
  const cacheRef = useRef(ordersCache);
  cacheRef.current = ordersCache;

  const etaSecs = o && o.status >= 0 && o.status < 4
    ? (4 - o.status) * (o.vertical === 'mart' ? 2 : 6) * 60
    : 0;
  const etaTimer = useCountdown(etaSecs, !!o && o.status >= 0 && o.status < 4);

  const applyOrder = (data) => {
    if (prevStatusRef.current !== null && data.status > prevStatusRef.current && data.status >= 0) {
      notify(`Order ${data.id}: ${ST[data.status]}`, 'order');
    }
    prevStatusRef.current = data.status;
    setO(data);
    saveOrderLocal(data);
    setErr('');
    if ((data.status === 4 || data.status < 0) && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const load = () => {
    api('/orders/' + id)
      .then(applyOrder)
      .catch(e => {
        const local = (cacheRef.current || []).find(x => x.id === id);
        if (local) applyOrder({ ...local, status: calcStatus(local) });
        else setErr(e.message);
      });
  };

  useEffect(() => {
    setRating(readRating(id));
    load();
    timerRef.current = setInterval(load, 3000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [id]);

  // Complete, exact itemized bill calculation so numbers ALWAYS sum to Total Paid
  const billBreakdown = useMemo(() => {
    if (!o) return null;
    const sub = o.sub ?? (o.lines || []).reduce((s, l) => s + l.price * l.qty, 0);
    const del = o.del ?? 0;
    const plat = o.plat ?? (o.vertical === 'mart' ? 4 : 5);
    const gst = o.gst ?? Math.round(sub * 0.05);
    const disc = o.disc ?? 0;
    const fc = o.freeCashUsed ?? 0;
    const tip = o.tip ?? 0;
    const total = o.total ?? Math.max(0, sub + del + plat + gst - disc - fc + tip);
    return { sub, del, plat, gst, disc, fc, tip, total };
  }, [o]);

  const cancel = async () => {
    setBusyCancel(true);
    try {
      const updated = await api(`/orders/${id}/cancel`, { method: 'POST' });
      applyOrder(updated);
      notify('Order cancelled' + (updated.freeCashUsed ? ' · Free Cash refunded' : ''), 'info');
    } catch {
      const refunded = markOrderCancelledLocal(id);
      if (o) applyOrder({ ...o, cancelled: true, status: -1 });
      notify('Order cancelled' + (refunded ? ' · Free Cash refunded' : ''), 'info');
    }
    setBusyCancel(false);
  };

  const reorder = async () => {
    try {
      const data = await api(`/orders/${id}/reorder`, { method: 'POST' });
      replaceCartBulk(data.rid, data.rname, data.vertical, data.items);
      notify('Order items added to cart', 'ok');
      nav('/cart');
    } catch {
      if (o?.lines?.length) {
        replaceCartBulk(o.rid, o.rname || 'Swiggyy', o.vertical || 'food', o.lines);
        notify('Order items added to cart', 'ok');
        nav('/cart');
      } else {
        notify('Could not reorder this item right now', 'err');
      }
    }
  };

  const shareTrack = async () => {
    const url = window.location.href;
    const text = `Tracking my Swiggyy order ${o.id} (${statusLabel(o)}) — ${url}`;
    try {
      if (navigator.share) await navigator.share({ title: `Order ${o.id}`, text, url });
      else {
        await navigator.clipboard.writeText(text);
        notify('Tracking link copied!', 'ok');
      }
    } catch {
      notify('Tracking link ready to share', 'info');
    }
  };

  const sendQuickChat = (msg) => {
    setChatSent(prev => [...prev, { text: msg, ts: fmtTime(Date.now()) }]);
    notify(`Sent to ${o.rider}: "${msg}"`, 'ok');
  };

  const submitRating = () => {
    if (!stars) return notify('Tap 1–5 stars first', 'info');
    const saved = { stars, tags: pickedTags, ts: Date.now() };
    localStorage.setItem('bd_rate_' + id, JSON.stringify(saved));
    setRating(saved);
    notify('Thanks for rating your order! ⭐', 'ok');
  };

  if (err && !o) {
    return (
      <div className="screen">
        <header className="simple-head">
          <button className="ib-plain" onClick={() => nav('/orders')} aria-label="Back to orders">←</button>
          <h2>Order Tracking</h2>
        </header>
        <div className="empty">
          <span aria-hidden="true">⚠️</span>
          <p className="err" role="alert">{err}</p>
          <button className="btn btn-org lnk" onClick={load}>Retry</button>
        </div>
      </div>
    );
  }
  if (!o) return <div className="pad skel-list"><div className="skel-card" /><div className="skel-card" /></div>;

  const ptIdx = o.status < 0 ? 0 : Math.min(4, Math.max(0, o.status));
  const riderPt = ROUTE_PTS[ptIdx];
  const progressPct = o.status < 0 ? 0 : (ptIdx / 4) * 100;
  const deliveryPin = pinFor(o.id);

  return (
    <div className="screen track-screen">
      <header className="simple-head">
        <button className="ib-plain" onClick={() => nav('/orders')} aria-label="Back to orders">←</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 className="trunc">
            {o.status === 0 ? 'Order Confirmed!' : o.status < 0 ? 'Order Cancelled' : o.status === 4 ? 'Delivered. Enjoy!' : ST[o.status]}
          </h2>
          <div className="mu">Order {o.id} · ₹{billBreakdown.total}</div>
        </div>
        <button className="ib-plain" onClick={shareTrack} aria-label="Share live tracking">⤴</button>
      </header>

      <div className="pad-feed">
        {/* Status hero pill & Live ETA */}
        <div className={`track-eta-card ${o.status < 0 ? 'cancelled' : o.status === 4 ? 'done' : ''}`}>
          <div className="row">
            <div>
              <span className="eta-kicker">
                {o.status < 0 ? 'REFUND PROCESSED' : o.status === 4 ? 'DELIVERED SAFELY' : 'LIVE ETA · ON TIME'}
              </span>
              <div className="eta-big">
                {o.status < 0
                  ? 'Order Cancelled'
                  : o.status === 4
                    ? 'Enjoy your meal! 🎉'
                    : `Arriving in ${etaTimer.mmss}`}
              </div>
              <div className="eta-sub">{o.rname || 'Swiggyy Partner'} · {o.vertical === 'mart' ? 'BiteMart Express' : 'Food Delivery'}</div>
            </div>
            {o.status >= 0 && o.status < 4 && (
              <div className="pin-pill">
                <small>OTP PIN</small>
                <b>{deliveryPin}</b>
              </div>
            )}
            {o.status === 4 && <div className="ok-mini" aria-hidden="true">✓</div>}
          </div>
        </div>

        {/* Rich SVG City Route Map with forward-facing animated scooter */}
        <div className="route-map" role="img" aria-label={`Live route map showing rider at ${statusLabel(o)}`}>
          <svg viewBox="0 0 360 156" className="route-svg" preserveAspectRatio="xMidYMid meet">
            <rect width="360" height="156" fill="#F8FAFC" />
            {/* Park blocks */}
            <rect x="14" y="14" width="70" height="44" rx="10" fill="#DCFCE7" />
            <rect x="268" y="88" width="78" height="54" rx="10" fill="#DCFCE7" />
            <rect x="128" y="12" width="66" height="32" rx="8" fill="#EFF6FF" />
            {/* Soft city roads */}
            <path d="M0 72 H360 M0 128 H360 M96 0 V156 M218 0 V156" stroke="#E2E8F0" strokeWidth="10" />
            <path d="M0 72 H360 M0 128 H360 M96 0 V156 M218 0 V156" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="6 6" />
            {/* Street labels */}
            <text x="16" y="68" fill="#94A3B8" fontSize="7" fontWeight="700">COLLEGE RD</text>
            <text x="224" y="14" fill="#94A3B8" fontSize="7" fontWeight="700">PANCHAVATI</text>

            {/* Full planned curved route */}
            <path
              d="M46 112 C90 100, 96 76, 178 92 C230 102, 232 52, 314 48"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="6 6"
            />
            {/* Active green/orange progress route */}
            <path
              d="M46 112 C90 100, 96 76, 178 92 C230 102, 232 52, 314 48"
              fill="none"
              stroke={o.status < 0 ? '#DC2626' : '#16A34A'}
              strokeWidth="5"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - progressPct}
              style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)' }}
            />

            {/* Restaurant start pin */}
            <g transform="translate(46, 112)">
              <circle r="13" fill="#FFF7ED" stroke="#FC8019" strokeWidth="2.5" />
              <text textAnchor="middle" dy="4" fontSize="13">🏪</text>
            </g>

            {/* Destination home pin with live pulse ring */}
            <g transform="translate(314, 48)">
              {o.status >= 0 && o.status < 4 && (
                <circle r="16" fill="rgba(22,163,74,0.22)" className="map-pulse" />
              )}
              <circle r="13" fill="#ECFDF5" stroke="#16A34A" strokeWidth="2.5" />
              <text textAnchor="middle" dy="4" fontSize="13">🏠</text>
            </g>

            {/* Forward-facing animated scooter (flipped with scaleX(-1) to drive RIGHT!) */}
            <g
              className="map-rider"
              style={{
                transformOrigin: '0 0',
                transform: `translate(${riderPt.x}px, ${riderPt.y - 6}px)`,
                transition: 'transform 1.1s cubic-bezier(.4,0,.2,1)',
              }}
            >
              <circle cy="6" r="14" fill="rgba(252,128,25,0.22)" />
              <g transform="scale(-1, 1)">
                <text textAnchor="middle" dy="10" fontSize="24">🛵</text>
              </g>
            </g>
          </svg>
          <div className="map-caption">
            <span>🏪 {o.rname || 'Restaurant'}</span>
            <span className="off">{o.status < 0 ? 'Cancelled' : o.status === 4 ? 'Reached!' : `${Math.round(progressPct)}% complete`}</span>
          </div>
        </div>

        {/* Connected Vertical Timeline */}
        <div className="box ord left timeline-box">
          {ST.map((s, i) => {
            const done = o.status >= i;
            const cur = o.status === i;
            const stepTs = fmtTime((o.createdAt || Date.now()) + i * 6000);
            return (
              <div key={s} className={`tstep ${done ? 'dn' : ''} ${cur ? 'cur' : ''} ${i === ST.length - 1 ? 'last' : ''}`}>
                <div className="tstep-rail">
                  <span className={`tdot ${cur ? 'pulse' : ''}`}>{done ? '✓' : ''}</span>
                  {i < ST.length - 1 && <span className={`tline ${o.status > i ? 'fill' : ''}`} />}
                </div>
                <div className="tstep-body">
                  <div className="row">
                    <b>{s}</b>
                    {done && <span className="mu">{stepTs}</span>}
                  </div>
                  <div className="mu">{ST_SUB[i]}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Post-delivery 5-Star Rating Widget */}
        {o.status === 4 && (
          <div className="box ord rate-card">
            {rating ? (
              <div className="center">
                <b style={{ color: 'var(--grn-d)' }}>Thanks for rating! {'★'.repeat(rating.stars)}</b>
                {rating.tags?.length > 0 && <div className="mu" style={{ marginTop: 4 }}>{rating.tags.join(' · ')}</div>}
              </div>
            ) : (
              <>
                <b>Rate your meal &amp; {o.rider}</b>
                <div className="stars-row" role="group" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} className={`star-btn ${stars >= n ? 'on' : ''}`} onClick={() => setStars(n)} aria-label={`${n} star`}>★</button>
                  ))}
                </div>
                <div className="chips" style={{ paddingTop: 2 }}>
                  {RATE_TAGS.map(t => (
                    <button
                      key={t}
                      className={`chip ${pickedTags.includes(t) ? 'on' : ''}`}
                      onClick={() => setPickedTags(prev => (prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]))}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button className="btn btn-org" onClick={submitRating}>Submit Rating</button>
              </>
            )}
          </div>
        )}

        {/* Interactive Delivery Partner Card */}
        <div className="box ord left">
          <div className="row">
            <div className="row2" style={{ minWidth: 0, flex: 1 }}>
              <div className="rider-av" aria-hidden="true">🧑</div>
              <div style={{ minWidth: 0 }}>
                <div className="row2" style={{ gap: 6 }}>
                  <b>{o.rider}</b>
                  <span className="rt">★ 4.9</span>
                </div>
                <div className="mu">Delivery partner · {o.address}</div>
              </div>
            </div>
          </div>
          {o.instructions && <div className="instr-note">📝 Note: {o.instructions}</div>}
          <div className="rider-actions">
            <button onClick={() => setCallOpen(true)}>📞 Call</button>
            <button onClick={() => setChatOpen(true)}>💬 Message</button>
            <button onClick={() => setReceiptOpen(true)}>🧾 Receipt</button>
          </div>
        </div>

        {/* Complete Exact Itemized Bill Breakdown (every rupee matches Total Paid!) */}
        <div className="box bill left">
          <div className="bill-head"><b>Bill Summary</b><span className="mu">{o.id}</span></div>
          {o.lines?.map(l => (
            <div key={l.id}><span>{l.name} × {l.qty}</span><span>₹{l.price * l.qty}</span></div>
          ))}
          <div className="bill-sep" />
          <div><span>Item total</span><span>₹{billBreakdown.sub}</span></div>
          <div><span>{o.all99 ? 'Delivery fee (99 Store)' : 'Delivery fee'}</span><span>{billBreakdown.del ? `₹${billBreakdown.del}` : 'FREE'}</span></div>
          <div><span>Platform fee</span><span>₹{billBreakdown.plat}</span></div>
          <div><span>GST (5%)</span><span>₹{billBreakdown.gst}</span></div>
          {billBreakdown.disc > 0 && (
            <div className="disc-row"><span>Coupon discount{o.coupon ? ` (${o.coupon})` : ''}</span><span>−₹{billBreakdown.disc}</span></div>
          )}
          {billBreakdown.fc > 0 && (
            <div className="disc-row"><span>Free Cash applied{o.status < 0 ? ' (refunded)' : ''}</span><span>−₹{billBreakdown.fc}</span></div>
          )}
          {billBreakdown.tip > 0 && (
            <div><span>Delivery partner tip</span><span>₹{billBreakdown.tip}</span></div>
          )}
          <div className="tt"><span>Total Paid</span><span>₹{billBreakdown.total}</span></div>
        </div>

        {err && <p className="err" role="alert">{err}</p>}
        {o.status >= 0 && o.status < 2 && (
          <button className="btn dg" onClick={cancel} disabled={busyCancel}>
            {busyCancel ? 'Cancelling…' : 'Cancel Order'}
          </button>
        )}
        {(o.status === 4 || o.status < 0) && (
          <button className="btn btn-org" onClick={reorder}>↻ Order Again</button>
        )}
      </div>

      {/* Simulated Call Sheet */}
      {callOpen && (
        <div className="ov" onClick={() => setCallOpen(false)}>
          <div className="sheet center" role="dialog" aria-modal="true" aria-label="Call delivery partner" onClick={e => e.stopPropagation()}>
            <div className="rider-av lg">🧑</div>
            <h3>Calling {o.rider}…</h3>
            <p className="mu">Number is masked for privacy (demo call only).</p>
            <button className="btn dg" onClick={() => setCallOpen(false)}>End Call</button>
          </div>
        </div>
      )}

      {/* Quick Chat Sheet */}
      {chatOpen && (
        <div className="ov" onClick={() => setChatOpen(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Message delivery partner" onClick={e => e.stopPropagation()}>
            <div className="row">
              <h3>Quick Message to {o.rider}</h3>
              <button className="ib-sm" onClick={() => setChatOpen(false)}>✕</button>
            </div>
            {chatSent.length > 0 && (
              <div className="chat-log">
                {chatSent.map((m, idx) => (
                  <div key={idx} className="chat-bubble">{m.text} <span>{m.ts}</span></div>
                ))}
              </div>
            )}
            <div className="chat-presets">
              {QUICK_CHATS.map(msg => (
                <button key={msg} className="chip" onClick={() => sendQuickChat(msg)}>{msg}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Printable GST Receipt Sheet */}
      {receiptOpen && (
        <div className="ov" onClick={() => setReceiptOpen(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Order receipt" onClick={e => e.stopPropagation()}>
            <div className="row">
              <h3>🧾 Swiggyy Receipt</h3>
              <button className="ib-sm" onClick={() => setReceiptOpen(false)}>✕</button>
            </div>
            <div className="mu">{o.rname} · Order {o.id} · {new Date(o.createdAt).toLocaleString()}</div>
            <div className="bill" style={{ borderTop: '1px dashed var(--bd)', paddingTop: 8 }}>
              {o.lines?.map(l => <div key={l.id}><span>{l.name} × {l.qty}</span><span>₹{l.price * l.qty}</span></div>)}
              <div><span>Item total</span><span>₹{billBreakdown.sub}</span></div>
              <div><span>Delivery + Platform</span><span>₹{billBreakdown.del + billBreakdown.plat}</span></div>
              <div><span>GST (5%)</span><span>₹{billBreakdown.gst}</span></div>
              {billBreakdown.disc + billBreakdown.fc > 0 && <div className="disc-row"><span>Savings</span><span>−₹{billBreakdown.disc + billBreakdown.fc}</span></div>}
              {billBreakdown.tip > 0 && <div><span>Rider tip</span><span>₹{billBreakdown.tip}</span></div>}
              <div className="tt"><span>Grand Total</span><span>₹{billBreakdown.total}</span></div>
            </div>
            <div className="row2">
              <button className="btn gh" onClick={() => setReceiptOpen(false)}>Close</button>
              <button className="btn btn-org" onClick={() => window.print()}>Print / Save PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
