import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, token, setToken, clearCache } from './api';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const EMPTY_CART = { rid: null, rname: '', vertical: 'food', items: {} };
const DEFAULT_ADDR = {
  id: 'addr_home',
  label: 'Home',
  address: 'Ashirwad Residency, Matrudarshan Colony, Near College Rd, Panchavati',
  landmark: 'Near Main Gate',
  city: 'Nashik',
  pincode: '422003',
  isDefault: true,
};

function readLS(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}

export function Provider({ children }) {
  const [user, setUser] = useState(null);
  const [guest, setGuest] = useState(() => readLS('bd_guest', false));
  const [ready, setReady] = useState(!token());
  const [cart, setCart] = useState(() => readLS('bd_cart', EMPTY_CART));
  const [pendingCartItem, setPendingCartItem] = useState(null);

  const [addresses, setAddresses] = useState(() => readLS('bd_addresses', [DEFAULT_ADDR]));
  const [activeAddrId, setActiveAddrId] = useState(() => readLS('bd_active_addr', 'addr_home'));
  const [guestFavorites, setGuestFavorites] = useState(() => readLS('bd_favs', []));
  const [locationMode, setLocationMode] = useState(() => readLS('bd_loc_mode', null));
  const [notifPerm, setNotifPerm] = useState(() => readLS('bd_notif_perm', null));
  const [theme, setTheme] = useState(() => readLS('bd_theme', 'light'));
  const [vegOnly, setVegOnly] = useState(() => readLS('bd_veg', false));
  const [seenExplore, setSeenExplore] = useState(() => readLS('bd_seen_explore', false));
  const [trainContext, setTrainContext] = useState(() => readLS('bd_train', null));
  const [ordersCache, setOrdersCache] = useState(() => readLS('bd_orders', []));

  // Global overlays & toasts
  const [modal, setModal] = useState(null); // 'location' | 'notif' | 'recap' | 'reward' | 'menu' | 'voice' | 'requestAddr' | {type:'legal', doc}
  const [toast, setToast] = useState(null);
  const [voiceQuery, setVoiceQuery] = useState('');

  const notify = useCallback((msg, tone = 'info') => {
    setToast({ id: Date.now(), msg, tone });
    if (notifPerm === true && 'Notification' in window && Notification.permission === 'granted' && tone === 'order') {
      try { new Notification('Swiggyy', { body: msg }); } catch {}
    }
  }, [notifPerm]);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist local state
  useEffect(() => { localStorage.setItem('bd_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('bd_guest', JSON.stringify(guest)); }, [guest]);
  useEffect(() => { localStorage.setItem('bd_addresses', JSON.stringify(addresses)); }, [addresses]);
  useEffect(() => { localStorage.setItem('bd_active_addr', JSON.stringify(activeAddrId)); }, [activeAddrId]);
  useEffect(() => { localStorage.setItem('bd_favs', JSON.stringify(guestFavorites)); }, [guestFavorites]);
  useEffect(() => { localStorage.setItem('bd_loc_mode', JSON.stringify(locationMode)); }, [locationMode]);
  useEffect(() => { localStorage.setItem('bd_notif_perm', JSON.stringify(notifPerm)); }, [notifPerm]);
  useEffect(() => { localStorage.setItem('bd_veg', JSON.stringify(vegOnly)); }, [vegOnly]);
  useEffect(() => { localStorage.setItem('bd_seen_explore', JSON.stringify(seenExplore)); }, [seenExplore]);
  useEffect(() => { localStorage.setItem('bd_train', JSON.stringify(trainContext)); }, [trainContext]);
  useEffect(() => { localStorage.setItem('bd_orders', JSON.stringify(ordersCache)); }, [ordersCache]);
  useEffect(() => {
    localStorage.setItem('bd_theme', JSON.stringify(theme));
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Hydrate authenticated user
  useEffect(() => {
    if (!token()) return;
    api('/me')
      .then(u => {
        setUser(u);
        setGuest(false);
        if (Array.isArray(u.addresses) && u.addresses.length) {
          setAddresses(u.addresses);
          const def = u.addresses.find(a => a.isDefault) || u.addresses[0];
          setActiveAddrId(def.id);
        }
        if (u.prefs?.locationMode != null) setLocationMode(u.prefs.locationMode);
        if (u.prefs?.notifications != null) setNotifPerm(u.prefs.notifications);
        if (u.prefs?.theme) setTheme(u.prefs.theme);
      })
      .catch(() => setToken(null))
      .finally(() => setReady(true));
  }, []);

  const login = useCallback((t, u) => {
    clearCache();
    setToken(t);
    setUser(u);
    setGuest(false);
    if (Array.isArray(u.addresses) && u.addresses.length) {
      setAddresses(u.addresses);
      const def = u.addresses.find(a => a.isDefault) || u.addresses[0];
      setActiveAddrId(def.id);
    }
    notify(`Welcome, ${u.name}!`, 'ok');
  }, [notify]);

  const enterGuest = useCallback(() => {
    setGuest(true);
    notify('Browsing as guest — log in to place orders', 'info');
  }, [notify]);

  const logout = useCallback(() => {
    clearCache();
    setToken(null);
    setUser(null);
    setGuest(false);
    setSeenExplore(false);
    notify('Logged out', 'info');
  }, [notify]);

  const updatePrefs = useCallback(async (patch) => {
    if (patch.locationMode !== undefined) setLocationMode(patch.locationMode);
    if (patch.notifications !== undefined) setNotifPerm(patch.notifications);
    if (patch.theme !== undefined) setTheme(patch.theme);
    if (user) {
      try {
        const updated = await api('/me', { method: 'PUT', body: { prefs: patch } });
        setUser(updated);
      } catch {}
    }
  }, [user]);

  const activeAddress = useMemo(() => {
    const found = addresses.find(a => a.id === activeAddrId);
    return found || addresses.find(a => a.isDefault) || addresses[0] || DEFAULT_ADDR;
  }, [addresses, activeAddrId]);

  const selectAddress = useCallback(async (addrId) => {
    setActiveAddrId(addrId);
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === addrId })));
    if (user) {
      try {
        const updated = await api('/addresses/' + addrId, { method: 'PUT', body: { isDefault: true } });
        setAddresses(updated);
      } catch {}
    }
    notify('Delivery location updated', 'ok');
  }, [user, notify]);

  const addAddress = useCallback(async (payload) => {
    if (user) {
      const list = await api('/addresses', { method: 'POST', body: payload });
      setAddresses(list);
      const def = list.find(a => a.isDefault) || list[0];
      if (def) setActiveAddrId(def.id);
    } else {
      const item = { ...payload, id: 'addr_' + Date.now(), isDefault: true };
      setAddresses(prev => [item, ...prev.map(a => ({ ...a, isDefault: false }))]);
      setActiveAddrId(item.id);
    }
    notify('Address saved', 'ok');
  }, [user, notify]);

  const updateAddress = useCallback(async (id, payload) => {
    if (user) {
      const list = await api('/addresses/' + id, { method: 'PUT', body: payload });
      setAddresses(list);
    } else {
      setAddresses(prev => prev.map(a => (a.id === id ? { ...a, ...payload } : a)));
    }
    notify('Address updated', 'ok');
  }, [user, notify]);

  const deleteAddress = useCallback(async (id) => {
    if (addresses.length <= 1) return notify('Keep at least one address', 'err');
    if (user) {
      const list = await api('/addresses/' + id, { method: 'DELETE' });
      setAddresses(list);
      setActiveAddrId((list.find(a => a.isDefault) || list[0]).id);
    } else {
      const next = addresses.filter(a => a.id !== id);
      if (!next.some(a => a.isDefault)) next[0].isDefault = true;
      setAddresses(next);
      setActiveAddrId(next[0].id);
    }
    notify('Address removed', 'info');
  }, [addresses, user, notify]);

  const favorites = user ? (user.favorites || []) : guestFavorites;
  const freeCash = user ? (user.freeCash ?? 30) : 30;

  const toggleFavorite = useCallback(async (rid) => {
    if (user) {
      try {
        const res = await api('/favorites/' + rid, { method: 'POST' });
        setUser(u => (u ? { ...u, favorites: res.favorites } : u));
        notify(res.saved ? 'Saved to favorites' : 'Removed from favorites', 'info');
      } catch (e) {
        notify(e.message, 'err');
      }
    } else {
      setGuestFavorites(prev => {
        const exists = prev.includes(rid);
        notify(exists ? 'Removed from favorites' : 'Saved to favorites', 'info');
        return exists ? prev.filter(x => x !== rid) : [...prev, rid];
      });
    }
  }, [user, notify]);

  // Cart helpers with conflict modal support
  const forceAdd = useCallback((rid, rname, vertical, m) => {
    setCart(c => {
      const same = c.rid === rid;
      const base = same ? c : { rid, rname: rname || 'Swiggyy Store', vertical: vertical || 'food', items: {} };
      const cur = base.items[m.id];
      return {
        ...base,
        rid,
        rname: rname || base.rname || 'Swiggyy Store',
        vertical: vertical || base.vertical || 'food',
        items: {
          ...base.items,
          [m.id]: {
            n: m.name,
            p: m.price,
            mrp: m.mrp || m.price,
            veg: !!m.veg,
            is99: !!m.is99,
            visual: m.visual || 'biryani',
            q: (cur?.q || 0) + 1,
          },
        },
      };
    });
  }, []);

  const add = useCallback((rid, m, meta = {}) => {
    const rname = meta.rname || m.rname || '';
    const vertical = meta.vertical || (rid === 'bitemart' ? 'mart' : 'food');
    setCart(c => {
      const hasItems = Object.keys(c.items).length > 0;
      if (hasItems && c.rid !== rid) {
        setPendingCartItem({ rid, rname, vertical, item: m, fromName: c.rname || 'another store' });
        return c;
      }
      const cur = c.items[m.id];
      return {
        rid,
        rname: rname || c.rname || 'Swiggyy Store',
        vertical,
        items: {
          ...c.items,
          [m.id]: {
            n: m.name,
            p: m.price,
            mrp: m.mrp || m.price,
            veg: !!m.veg,
            is99: !!m.is99,
            visual: m.visual || 'biryani',
            q: (cur?.q || 0) + 1,
          },
        },
      };
    });
  }, []);

  const confirmReplaceCart = useCallback(() => {
    if (!pendingCartItem) return;
    const { rid, rname, vertical, item } = pendingCartItem;
    setCart({
      rid,
      rname: rname || 'Swiggyy Store',
      vertical,
      items: {
        [item.id]: {
          n: item.name,
          p: item.price,
          mrp: item.mrp || item.price,
          veg: !!item.veg,
          is99: !!item.is99,
          visual: item.visual || 'biryani',
          q: 1,
        },
      },
    });
    setPendingCartItem(null);
    notify(`Started new cart from ${rname || 'selected store'}`, 'ok');
  }, [pendingCartItem, notify]);

  const dec = useCallback((id) => {
    setCart(c => {
      const items = { ...c.items };
      if (!items[id]) return c;
      if (items[id].q > 1) items[id] = { ...items[id], q: items[id].q - 1 };
      else delete items[id];
      return Object.keys(items).length ? { ...c, items } : EMPTY_CART;
    });
  }, []);

  const replaceCartBulk = useCallback((rid, rname, vertical, lines) => {
    const items = {};
    lines.forEach(l => {
      items[l.id] = { n: l.name, p: l.price, mrp: l.mrp || l.price, veg: !!l.veg, is99: !!l.is99, visual: l.visual || 'biryani', q: l.qty || 1 };
    });
    setCart({ rid, rname, vertical: vertical || 'food', items });
  }, []);

  const clear = useCallback(() => setCart(EMPTY_CART), []);
  const count = useMemo(() => Object.values(cart.items).reduce((a, b) => a + b.q, 0), [cart]);
  const subtotal = useMemo(() => Object.values(cart.items).reduce((a, b) => a + b.p * b.q, 0), [cart]);

  const saveOrderLocal = useCallback((order) => {
    if (!order?.id) return;
    setOrdersCache(prev => {
      const rest = prev.filter(o => o.id !== order.id);
      return [order, ...rest].slice(0, 30);
    });
  }, []);

  const mergeServerOrders = useCallback((serverList = []) => {
    setOrdersCache(prev => {
      const map = new Map();
      prev.forEach(o => map.set(o.id, o));
      serverList.forEach(o => map.set(o.id, o));
      return Array.from(map.values())
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, 30);
    });
  }, []);

  const markOrderCancelledLocal = useCallback((id) => {
    let refunded = 0;
    setOrdersCache(prev => prev.map(o => {
      if (o.id !== id || o.cancelled) return o;
      refunded = o.freeCashUsed || 0;
      return { ...o, cancelled: true, status: -1 };
    }));
    if (refunded > 0) {
      setUser(u => {
        if (!u) return u;
        const hist = [{ id: 'fc_ref_' + id, label: `Refund · ${id}`, amount: refunded, ts: Date.now() }, ...(u.freeCashHistory || [])];
        return { ...u, freeCash: (u.freeCash ?? 0) + refunded, freeCashHistory: hist };
      });
    }
    return refunded;
  }, []);

  const isAllowed = !!user || guest;

  const value = {
    user,
    setUser,
    guest,
    isAllowed,
    ready,
    login,
    enterGuest,
    logout,
    cart,
    add,
    forceAdd,
    dec,
    clear,
    replaceCartBulk,
    count,
    subtotal,
    pendingCartItem,
    setPendingCartItem,
    confirmReplaceCart,
    addresses,
    activeAddress,
    selectAddress,
    addAddress,
    updateAddress,
    deleteAddress,
    favorites,
    toggleFavorite,
    freeCash,
    locationMode,
    notifPerm,
    updatePrefs,
    theme,
    setTheme: t => updatePrefs({ theme: t }),
    vegOnly,
    setVegOnly,
    seenExplore,
    setSeenExplore,
    trainContext,
    setTrainContext,
    ordersCache,
    saveOrderLocal,
    mergeServerOrders,
    markOrderCancelledLocal,
    modal,
    setModal,
    toast,
    notify,
    dismissToast,
    voiceQuery,
    setVoiceQuery,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
