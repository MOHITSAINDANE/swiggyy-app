import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';

const ST = ['Confirmed', 'Preparing', 'Picked up', 'On the way', 'Delivered'];
const calcStatus = o => (o.cancelled ? -1 : Math.min(4, Math.floor((Date.now() - (o.createdAt || Date.now())) / 6000)));
const statusLabel = o => (o.status < 0 ? 'Cancelled' : ST[o.status] || 'Confirmed');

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
              <span className={`tag ${o.status < 0 ? 'tag-dg' : ''}`}>{statusLabel(o)}</span>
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
  const prevStatusRef = useRef(null);
  const timerRef = useRef(null);
  const cacheRef = useRef(ordersCache);
  cacheRef.current = ordersCache;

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
        if (local) {
          applyOrder({ ...local, status: calcStatus(local) });
        } else {
          setErr(e.message);
        }
      });
  };

  useEffect(() => {
    load();
    timerRef.current = setInterval(load, 3000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id]);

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

  const pos = o.status < 0 ? 5 : 8 + o.status * 21;

  return (
    <div className="screen">
      <header className="simple-head">
        <button className="ib-plain" onClick={() => nav('/orders')} aria-label="Back to orders">←</button>
        <div>
          <h2>{o.status === 0 ? 'Order Confirmed!' : o.status < 0 ? 'Order Cancelled' : o.status === 4 ? 'Delivered. Enjoy!' : ST[o.status]}</h2>
          <div className="mu">Order {o.id} · ₹{o.total}</div>
        </div>
      </header>
      <div className="pad-feed center">
        {o.status === 0 && <div className="ok" aria-hidden="true">✓</div>}
        <div className="map" role="img" aria-label="Live rider position">
          <div className="rd" />
          <span className="rider" style={{ left: pos + '%' }}>🛵</span>
          <span className="pin">🏠</span>
        </div>
        {o.status >= 0 && o.status < 4 && (
          <p><b>Arriving in about {(4 - o.status) * (o.vertical === 'mart' ? 2 : 6)} min</b></p>
        )}
        <div className="box left">
          {ST.map((s, i) => (
            <div key={s} className={`step ${o.status >= i ? 'dn' : ''} ${o.status === i ? 'cur' : ''}`}>
              <i aria-hidden="true">{o.status >= i ? '✓' : ''}</i>
              <span>{s}</span>
            </div>
          ))}
        </div>
        <div className="box ord left">
          <b>🧑 {o.rider}</b>
          <div className="mu">Delivery partner · {o.address}</div>
          {o.freeCashUsed > 0 && <div className="off" style={{ marginTop: 4 }}>Free Cash used: ₹{o.freeCashUsed}{o.status < 0 ? ' (refunded)' : ''}</div>}
          {o.instructions && <div className="mu" style={{ marginTop: 4 }}>Note: {o.instructions}</div>}
        </div>
        <div className="box bill left">
          {o.lines?.map(l => (
            <div key={l.id}><span>{l.name} × {l.qty}</span><span>₹{l.price * l.qty}</span></div>
          ))}
          {o.disc > 0 && <div className="disc-row"><span>Coupon discount</span><span>−₹{o.disc}</span></div>}
          {o.freeCashUsed > 0 && <div className="disc-row"><span>Free Cash</span><span>−₹{o.freeCashUsed}</span></div>}
          <div className="tt"><span>Total Paid</span><span>₹{o.total}</span></div>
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
    </div>
  );
}
