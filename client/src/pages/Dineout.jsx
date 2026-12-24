import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { VerticalTabs } from '../components/VerticalTabs';
import { FoodVisual } from '../components/FoodVisual';

export default function Dineout() {
  const nav = useNavigate();
  const { user, activeAddress, setModal, notify } = useApp();
  const [venues, setVenues] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [q, setQ] = useState('');
  const [veg, setVeg] = useState(false);
  const [selected, setSelected] = useState(null);
  const [slot, setSlot] = useState('');
  const [guests, setGuests] = useState(2);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/dineout?q=${encodeURIComponent(q)}&veg=${veg ? 1 : 0}`).then(setVenues).catch(() => {});
  }, [q, veg]);

  useEffect(() => {
    if (user) api('/bookings').then(setBookings).catch(() => {});
  }, [user]);

  const confirm = async () => {
    if (!user) {
      notify('Log in to reserve a table', 'info');
      return nav('/login');
    }
    setBusy(true);
    try {
      const b = await api('/bookings', { method: 'POST', body: { venueId: selected.id, slot, guests } });
      setBookings(prev => [b, ...prev]);
      setSelected(null);
      notify(`Table reserved at ${b.venueName} (${b.slot})`, 'ok');
    } catch (e) {
      notify(e.message, 'err');
    }
    setBusy(false);
  };

  const cancelBooking = async (id) => {
    await api('/bookings/' + id, { method: 'DELETE' });
    setBookings(prev => prev.filter(b => b.id !== id));
    notify('Booking cancelled', 'info');
  };

  return (
    <div className="screen dine-screen">
      <header className="top-bar light">
        <button className="loc-pill dark" onClick={() => nav('/location')}>
          <div className="loc-l1"><b>Dineout</b> <span>›</span></div>
          <div className="loc-l2">{activeAddress.label}: {activeAddress.address}</div>
        </button>
        <div className="top-right">
          <button className="menu-circle light" onClick={() => setModal('menu')} aria-label="Open menu">☰</button>
        </div>
      </header>

      <VerticalTabs active="dineout" />

      <div className="pad-feed">
        <div className="mart-search">
          <span aria-hidden="true">🔍</span>
          <input type="search" placeholder="Search cafes, rooftops, dining…" value={q} onChange={e => setQ(e.target.value)} />
        </div>

        <div className="chips">
          <button className={`chip ${veg ? 'on' : ''}`} onClick={() => setVeg(!veg)}>Pure Veg</button>
          <span className="chip on-purple">Up to 35% OFF on Bill</span>
        </div>

        {bookings.length > 0 && (
          <section className="box ord">
            <div className="row"><b>Your Table Bookings</b><span className="pill-ok">{bookings.length}</span></div>
            {bookings.map(b => (
              <div key={b.id} className="it">
                <div>
                  <b>{b.venueName}</b>
                  <div className="mu">{b.slot} · {b.guests} guests · {b.offer}</div>
                </div>
                <button className="dg-txt" onClick={() => cancelBooking(b.id)}>Cancel</button>
              </div>
            ))}
          </section>
        )}

        {venues?.map(v => (
          <div key={v.id} className="dine-card">
            <div className="dine-hero">
              <FoodVisual type={v.visual} size="lg">
                <div className="dc-scrim">
                  <div><b>{v.offer}</b><span>{v.extra}</span></div>
                  <span className="rt">★ {v.rating}</span>
                </div>
              </FoodVisual>
            </div>
            <div className="cb">
              <div className="row">
                <b>{v.name}</b>
                <span className="mu">{v.distance}</span>
              </div>
              <span className="mu">{v.cuisine} · {v.area} · ₹{v.costForTwo} for two</span>
              <button
                className="btn-dine"
                onClick={() => { setSelected(v); setSlot(v.slots[0]); setGuests(2); }}
              >
                Reserve a Table
              </button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="ov" onClick={() => setSelected(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Book table" onClick={e => e.stopPropagation()}>
            <div className="row">
              <h3>{selected.name}</h3>
              <button className="ib-sm" onClick={() => setSelected(null)}>✕</button>
            </div>
            <p className="off">{selected.offer}</p>
            <label>Guests
              <div className="chips">
                {[2, 3, 4, 6, 8].map(g => (
                  <button key={g} className={`chip ${guests === g ? 'on' : ''}`} onClick={() => setGuests(g)}>{g} guests</button>
                ))}
              </div>
            </label>
            <label>Select Time Slot
              <div className="chips">
                {selected.slots.map(s => (
                  <button key={s} className={`chip ${slot === s ? 'on' : ''}`} onClick={() => setSlot(s)}>{s}</button>
                ))}
              </div>
            </label>
            <button className="btn btn-org" onClick={confirm} disabled={busy}>
              {busy ? 'Booking…' : `Confirm Table · ${guests} guests at ${slot}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
