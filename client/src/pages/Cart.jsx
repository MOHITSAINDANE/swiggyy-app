import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { VegIcon } from '../components/FoodVisual';

export default function Cart() {
  const nav = useNavigate();
  const { user, cart, add, dec, clear, activeAddress, freeCash, setUser, trainContext, notify } = useApp();
  const [coupons, setCoupons] = useState([]);
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState('');
  const [useFreeCash, setUseFreeCash] = useState(true);
  const [tip, setTip] = useState(0);
  const [instructions, setInstructions] = useState('');
  const [bill, setBill] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const ids = Object.keys(cart.items);
  const body = () => ({
    items: ids.map(id => ({ id, qty: cart.items[id].q })),
    coupon: applied,
    tip,
    useFreeCash,
  });

  useEffect(() => {
    api('/coupons').then(setCoupons).catch(() => {});
  }, []);

  useEffect(() => {
    if (!ids.length) return setBill(null);
    api('/quote', { method: 'POST', body: body() })
      .then(b => { setBill(b); setErr(''); })
      .catch(e => setErr(e.message));
  }, [cart, applied, tip, useFreeCash]);

  if (!ids.length) {
    return (
      <div className="screen">
        <header className="simple-head">
          <button className="ib-plain" onClick={() => nav(-1)} aria-label="Back">←</button>
          <h2>Your Cart</h2>
        </header>
        <div className="empty">
          <span aria-hidden="true">🛒</span>
          <h3>Your cart is empty</h3>
          <p className="mu">Add dishes from Food, 99 Store, or BiteMart groceries.</p>
          <div className="row2">
            <Link to="/" className="btn btn-org lnk">Browse Food</Link>
            <Link to="/mart" className="btn gh lnk">Open BiteMart</Link>
          </div>
        </div>
      </div>
    );
  }

  const place = async () => {
    if (!user) {
      notify('Please log in to place your order', 'info');
      return nav('/login');
    }
    setBusy(true);
    try {
      const addrStr = trainContext
        ? `Train · ${trainContext.stationName} · Coach ${trainContext.coach} (PNR ${trainContext.pnr})`
        : `${activeAddress.label} · ${activeAddress.address}`;
      const o = await api('/orders', {
        method: 'POST',
        body: { ...body(), address: addrStr, instructions, trainInfo: trainContext },
      });
      if (o.freeCashUsed > 0) {
        setUser(u => (u ? { ...u, freeCash: Math.max(0, (u.freeCash ?? 30) - o.freeCashUsed) } : u));
      }
      clear();
      notify(`Order ${o.id} confirmed!`, 'order');
      nav('/orders/' + o.id);
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  const row = (a, b, cls = '') => <div className={cls}><span>{a}</span><span>{b}</span></div>;

  return (
    <div className="screen">
      <header className="simple-head">
        <button className="ib-plain" onClick={() => nav(-1)} aria-label="Back">←</button>
        <div>
          <h2>{cart.rname || (cart.vertical === 'mart' ? 'BiteMart Express' : 'Your Cart')}</h2>
          <div className="mu">{cart.vertical === 'mart' ? '⚡ Delivery in 11 mins' : 'Freshly prepared to order'}</div>
        </div>
      </header>

      <div className="pad-feed">
        {bill?.savings > 0 && (
          <div className="savings-pill">🎉 You&apos;re saving <b>₹{bill.savings}</b> on this order!</div>
        )}

        <div className="box">
          {ids.map(id => {
            const it = cart.items[id];
            return (
              <div className="it" key={id}>
                <div className="it-mid">
                  <div className="s99-title">
                    <VegIcon veg={it.veg} triangle={!it.veg} />
                    <b>{it.n}</b>
                  </div>
                  <div className="mu">₹{it.p * it.q} {it.mrp > it.p && <del>₹{it.mrp * it.q}</del>}</div>
                </div>
                <div className="stepper compact">
                  <button onClick={() => dec(id)} aria-label={`Remove one ${it.n}`}>−</button>
                  <b>{it.q}</b>
                  <button onClick={() => add(cart.rid, { id, name: it.n, price: it.p, mrp: it.mrp, veg: it.veg, is99: it.is99, visual: it.visual }, { rname: cart.rname, vertical: cart.vertical })} aria-label={`Add one more ${it.n}`}>+</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Free Cash Wallet Toggle */}
        <button
          className={`fc-cart-toggle ${useFreeCash && bill?.freeCashUsed > 0 ? 'on' : ''}`}
          onClick={() => setUseFreeCash(v => !v)}
          disabled={bill?.sub < 99}
        >
          <div className="row2" style={{ minWidth: 0, flex: 1 }}>
            <span className="coin-mini" style={{ flexShrink: 0 }}>₹</span>
            <div className="left" style={{ minWidth: 0 }}>
              <b>Apply Free Cash (₹{freeCash})</b>
              <div className="mu">{bill?.freeCashMsg || (useFreeCash && bill?.freeCashUsed ? `Saving ₹${bill.freeCashUsed} on this order` : 'Applies on orders above ₹99')}</div>
            </div>
          </div>
          <span className={`mini-toggle ${useFreeCash && bill?.freeCashUsed > 0 ? 'on' : ''}`} style={{ flexShrink: 0 }}><i /></span>
        </button>

        <h3>Coupons</h3>
        <div className="row2">
          <input className="inp" placeholder="Enter coupon code" value={coupon} onChange={e => setCoupon(e.target.value)} />
          <button className="chip on" onClick={() => setApplied(coupon.trim().toUpperCase())}>Apply</button>
        </div>
        <div className="chips">
          {coupons.map(c => (
            <button
              key={c.code}
              className={`chip ${applied === c.code ? 'on' : ''}`}
              onClick={() => { setCoupon(c.code); setApplied(c.code); }}
              title={c.desc}
            >
              {c.code}
            </button>
          ))}
        </div>
        {bill?.msg && <p className="err" role="alert">{bill.msg}</p>}

        <h3>Tip your delivery partner</h3>
        <div className="chips">
          {[0, 20, 30, 50].map(t => (
            <button key={t} className={`chip ${tip === t ? 'on' : ''}`} onClick={() => setTip(t)}>
              {t ? `₹${t}` : 'No tip'}
            </button>
          ))}
        </div>

        <h3>Deliver to</h3>
        <button className="box ord addr-select" onClick={() => nav('/location')}>
          <div>
            <b>{trainContext ? `🚆 ${trainContext.stationName} · ${trainContext.coach}` : `📍 ${activeAddress.label}`}</b>
            <div className="mu trunc">{trainContext ? `PNR ${trainContext.pnr}` : activeAddress.address}</div>
          </div>
          <span className="clear-link">Change</span>
        </button>

        <input
          className="inp"
          placeholder="Delivery instructions (e.g. Ring bell, no cutlery)"
          value={instructions}
          onChange={e => setInstructions(e.target.value)}
        />

        {bill && (
          <>
            <h3>Bill Details</h3>
            <div className="box bill">
              {row('Item total', `₹${bill.sub}`)}
              {row(bill.all99 ? 'Delivery fee (99 Store)' : 'Delivery fee', bill.del ? `₹${bill.del}` : 'FREE')}
              {row('Platform fee', `₹${bill.plat}`)}
              {row('GST (5%)', `₹${bill.gst}`)}
              {bill.disc > 0 && row(`Coupon (${bill.coupon})`, `−₹${bill.disc}`, 'disc-row')}
              {bill.freeCashUsed > 0 && row('Free Cash applied', `−₹${bill.freeCashUsed}`, 'disc-row')}
              {bill.tip > 0 && row('Delivery partner tip', `₹${bill.tip}`)}
              {row('To pay', `₹${bill.total}`, 'tt')}
            </div>
          </>
        )}

        {err && !bill?.msg && <p className="err" role="alert">{err}</p>}
        <button className="btn btn-org" onClick={place} disabled={busy || !bill}>
          {busy ? 'Placing order…' : user ? `Place Order · ₹${bill?.total || 0}` : `Log in to Pay · ₹${bill?.total || 0}`}
        </button>
      </div>
    </div>
  );
}
