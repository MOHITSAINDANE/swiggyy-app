import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';

const ST = ['Confirmed', 'Preparing', 'Picked up', 'On the way', 'Delivered'];
const statusLabel = o => (o.status < 0 ? 'Cancelled' : ST[o.status]);

export default function Orders() {
  const nav = useNavigate();
  const { user, replaceCartBulk, notify } = useApp();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!user) return;
    api('/orders').then(setList).catch(e => setErr(e.message));
  }, [user]);

  const reorder = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const data = await api(`/orders/${id}/reorder`, { method: 'POST' });
      replaceCartBulk(data.rid, data.rname, data.vertical, data.items);
      notify('Order items added to cart', 'ok');
      nav('/cart');
    } catch (x) {
      notify(x.message, 'err');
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
            <Link to="/login" className="btn btn-org lnk">Log in</Link>
          </div>
        )}
        {err && <p className="err" role="alert">{err}</p>}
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
  const { notify } = useApp();
  const [o, setO] = useState(null);
  const [err, setErr] = useState('');
  const prevStatusRef = useRef(null);

  const load = () => {
    api('/orders/' + id)
      .then(data => {
        if (prevStatusRef.current !== null && data.status > prevStatusRef.current && data.status >= 0) {
          notify(`Order ${data.id}: ${ST[data.status]}`, 'order');
        }
        prevStatusRef.current = data.status;
        setO(data);
      })
      .catch(e => setErr(e.message));
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [id]);

  const cancel = async () => {
    try {
      const updated = await api(`/orders/${id}/cancel`, { method: 'POST' });
      setO(updated);
      notify('Order cancelled' + (updated.freeCashUsed ? ' · Free Cash refunded' : ''), 'info');
    } catch (e) {
      setErr(e.message);
    }
  };

  if (err && !o) return <p className="pad err" role="alert">{err}</p>;
  if (!o) return <p className="pad mu">Loading order tracking…</p>;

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
          {o.freeCashUsed > 0 && <div className="off" style={{ marginTop: 4 }}>Free Cash used: ₹{o.freeCashUsed}</div>}
          {o.instructions && <div className="mu" style={{ marginTop: 4 }}>Note: {o.instructions}</div>}
        </div>
        {err && <p className="err" role="alert">{err}</p>}
        {o.status >= 0 && o.status < 2 && (
          <button className="btn dg" onClick={cancel}>Cancel Order</button>
        )}
      </div>
    </div>
  );
}
