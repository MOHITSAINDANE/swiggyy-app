import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { popularAreas } from '../data/catalog';

export default function Location() {
  const nav = useNavigate();
  const loc = useLocation();
  const {
    addresses,
    activeAddress,
    selectAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    locationMode,
    setModal,
    notify,
  } = useApp();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState(popularAreas);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [form, setForm] = useState({ label: 'Home', address: '', landmark: '', city: 'Nashik', pincode: '' });
  const [err, setErr] = useState('');

  // Auto-open Location Permission modal when arriving fresh from login if never asked
  useEffect(() => {
    if (loc.state?.fromLogin && !locationMode) {
      const t = setTimeout(() => setModal('location'), 250);
      return () => clearTimeout(t);
    }
  }, [loc.state, locationMode, setModal]);

  useEffect(() => {
    const ql = query.trim().toLowerCase();
    setSuggestions(ql ? popularAreas.filter(a => (a.label + ' ' + a.detail + ' ' + a.pincode).toLowerCase().includes(ql)) : popularAreas);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      api(`/locations/search?q=${encodeURIComponent(query)}`, { signal: ctrl.signal, cacheTtl: 60000 })
        .then(d => { if (Array.isArray(d)) setSuggestions(d); })
        .catch(() => {});
    }, ql ? 150 : 0);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query]);

  const filteredSaved = addresses.filter(a =>
    !query.trim() || (a.label + ' ' + a.address + ' ' + (a.city || '')).toLowerCase().includes(query.toLowerCase())
  );

  const pickSaved = async (addr) => {
    await selectAddress(addr.id);
    nav('/');
  };

  const pickSuggestion = async (area) => {
    await addAddress({
      label: 'Other',
      address: `${area.detail}, ${area.label}`,
      city: area.label.split(',').pop()?.trim() || 'Nashik',
      pincode: area.pincode || '',
      isDefault: true,
    });
    nav('/');
  };

  const openEdit = (addr) => {
    setMenuOpenId(null);
    setEditingId(addr.id);
    setForm({
      label: addr.label || 'Home',
      address: addr.address || '',
      landmark: addr.landmark || '',
      city: addr.city || 'Nashik',
      pincode: addr.pincode || '',
    });
    setErr('');
    setShowAdd(true);
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ label: 'Home', address: '', landmark: '', city: 'Nashik', pincode: '' });
    setErr('');
    setShowAdd(true);
  };

  const saveNew = async (e) => {
    e.preventDefault();
    if (!form.address.trim()) return setErr('Enter full street address');
    if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) return setErr('Pincode must be 6 digits');
    setErr('');
    if (editingId) {
      await updateAddress(editingId, form);
      setShowAdd(false);
      setEditingId(null);
    } else {
      await addAddress({ ...form, isDefault: true });
      setShowAdd(false);
      nav('/');
    }
    setForm({ label: 'Home', address: '', landmark: '', city: 'Nashik', pincode: '' });
  };

  const locEnabled = locationMode && locationMode !== 'denied';

  return (
    <div className="screen loc-screen">
      <header className="loc-header">
        <button className="ib-plain" onClick={() => nav('/')} aria-label="Back to home">←</button>
        <h2>Select Your Location</h2>
        <span className={`loc-spin ${locEnabled ? 'on' : ''}`} title={locEnabled ? 'Location active' : 'Location off'} aria-hidden="true" />
      </header>

      <div className="loc-body">
        <div className="loc-search">
          <input
            type="search"
            placeholder="Search an area or address"
            aria-label="Search an area or address"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <span className="loc-sico" aria-hidden="true">🔍</span>
        </div>

        <div className="loc-actions">
          <button className="loc-tile" onClick={() => setModal('location')}>
            <span className={`mini-toggle ${locEnabled ? 'on' : ''}`} aria-hidden="true"><i /></span>
            <span>Turn on<br />Location</span>
          </button>
          <button className="loc-tile" onClick={openNew}>
            <span className="tile-plus" aria-hidden="true">＋</span>
            <span>Add New<br />Address</span>
          </button>
          <button className="loc-tile" onClick={() => setModal('requestAddr')}>
            <span className="tile-wa" aria-hidden="true">💬</span>
            <span>Request<br />Address</span>
          </button>
        </div>

        <div className="loc-sec-title">SAVED ADDRESSES</div>
        {filteredSaved.map(addr => {
          const isActive = addr.id === activeAddress?.id;
          return (
            <div key={addr.id} className={`addr-card ${isActive ? 'active' : ''}`}>
              <button className="addr-main" onClick={() => pickSaved(addr)}>
                <div className="addr-ico" aria-hidden="true">
                  {addr.label === 'Work' ? '💼' : addr.label === 'Home' ? '🏠' : '📍'}
                </div>
                <div className="addr-text">
                  <div className="row">
                    <b>{addr.label}</b>
                    {isActive && <span className="pill-ok">Selected</span>}
                  </div>
                  <p>{addr.address}</p>
                </div>
              </button>
              <button
                className="addr-more"
                onClick={() => setMenuOpenId(menuOpenId === addr.id ? null : addr.id)}
                aria-label={`Options for ${addr.label}`}
              >
                ⋮
              </button>
              {menuOpenId === addr.id && (
                <div className="addr-menu">
                  <button onClick={() => { setMenuOpenId(null); pickSaved(addr); }}>Set as default</button>
                  <button onClick={() => openEdit(addr)}>Edit address</button>
                  <button onClick={() => {
                    navigator.clipboard?.writeText(addr.address).catch(() => {});
                    notify('Address copied', 'ok');
                    setMenuOpenId(null);
                  }}>Share / Copy</button>
                  <button className="dg-txt" onClick={() => { setMenuOpenId(null); deleteAddress(addr.id); }}>Delete</button>
                </div>
              )}
            </div>
          );
        })}

        <div className="loc-sec-title">{query.trim() ? 'SEARCH RESULTS' : 'POPULAR AREAS NEARBY'}</div>
        <div className="area-list">
          {suggestions.map(area => (
            <button key={area.label} className="area-row" onClick={() => pickSuggestion(area)}>
              <span aria-hidden="true">📌</span>
              <div>
                <b>{area.label}</b>
                <p className="mu">{area.detail} · {area.pincode}</p>
              </div>
            </button>
          ))}
          {!suggestions.length && <p className="mu pad-sm">No matching area found. Try &ldquo;Add New Address&rdquo; above.</p>}
        </div>
      </div>

      {showAdd && (
        <div className="ov" onClick={() => { setShowAdd(false); setEditingId(null); }}>
          <form className="sheet" onSubmit={saveNew} onClick={e => e.stopPropagation()}>
            <div className="row">
              <h3>{editingId ? 'Edit Address' : 'Add New Address'}</h3>
              <button type="button" className="ib-sm" onClick={() => { setShowAdd(false); setEditingId(null); }}>✕</button>
            </div>
            <div className="chips">
              {['Home', 'Work', 'Other'].map(lbl => (
                <button
                  type="button"
                  key={lbl}
                  className={`chip ${form.label === lbl ? 'on' : ''}`}
                  onClick={() => setForm({ ...form, label: lbl })}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <label>Flat / House / Street address
              <input className="inp" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="e.g. 14 Sunrise Heights, College Rd" required />
            </label>
            <label>Landmark (optional)
              <input className="inp" value={form.landmark} onChange={e => setForm({ ...form, landmark: e.target.value })} placeholder="Near Metro / Temple" />
            </label>
            <div className="row2">
              <label style={{ flex: 1 }}>City
                <input className="inp" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
              </label>
              <label style={{ width: 110 }}>Pincode
                <input className="inp" maxLength={6} inputMode="numeric" value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })} placeholder="422003" />
              </label>
            </div>
            {err && <p className="err">{err}</p>}
            <button className="btn btn-org">{editingId ? 'Update Address' : 'Save & Select Address'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
