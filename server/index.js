import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  restaurants,
  coupons,
  martCategories,
  martItems,
  dineoutVenues,
  trainStations,
  popularAreas,
  promos,
  mindCategories,
} from './data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : process.env.VERCEL
    ? '/tmp/swiggyy-db.json'
    : path.join(__dirname, 'db.json');
try { fs.mkdirSync(path.dirname(DB), { recursive: true }); } catch {}
let db = { users: {}, sessions: {}, orders: [], bookings: [] };
try {
  const loaded = JSON.parse(fs.readFileSync(DB, 'utf8'));
  db = { users: {}, sessions: {}, orders: [], bookings: [], ...loaded };
} catch {}
const save = () => {
  try { fs.writeFileSync(DB, JSON.stringify(db, null, 2)); } catch (e) { console.error('DB save skipped:', e.message); }
};

const ITEMS = {};
restaurants.forEach(r =>
  r.menu.forEach(m => {
    ITEMS[m.id] = { ...m, rid: r.id, rname: r.name, vertical: 'food' };
  })
);
martItems.forEach(m => {
  ITEMS[m.id] = { ...m, rid: 'bitemart', rname: 'BiteMart Express', vertical: 'mart' };
});

const otps = new Map();
const RIDERS = ['Ravi K.', 'Aman S.', 'Sneha P.', 'Imran Q.', 'Neha D.'];
const TOKEN_SECRET = process.env.SESSION_SECRET || 'swiggyy-demo-stateless-v1-secret';

const b64u = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
const signStr = str => crypto.createHmac('sha256', TOKEN_SECRET).update(str).digest('base64url');
const safeEq = (a, b) => {
  const ab = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
};
const signPayload = (prefix, payload) => {
  const body = b64u(payload);
  return `${prefix}.${body}.${signStr(`${prefix}.${body}`)}`;
};
const verifySigned = (prefix, tok) => {
  if (!tok || typeof tok !== 'string') return null;
  const parts = tok.split('.');
  if (parts.length !== 3 || parts[0] !== prefix) return null;
  const expected = signStr(`${prefix}.${parts[1]}`);
  if (!safeEq(parts[2], expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    if (data.exp && data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
};
const hashOtp = (phone, otp) => signStr(`otp:${phone}:${otp}`);

const defaultAddresses = () => [
  {
    id: 'addr_home',
    label: 'Home',
    address: 'Ashirwad Residency, Matrudarshan Colony, Near College Rd, Panchavati',
    landmark: 'Near Main Gate',
    city: 'Nashik',
    pincode: '422003',
    isDefault: true,
  },
];

const defaultPrefs = () => ({
  notifications: null, // null = not asked, true = allowed, false = denied
  locationMode: null,  // null = not asked, 'precise', 'approximate', 'once', 'denied'
  theme: 'light',
});

function ensureUserShape(u) {
  if (!u) return u;
  if (!Array.isArray(u.addresses) || !u.addresses.length) u.addresses = defaultAddresses();
  if (!Array.isArray(u.favorites)) u.favorites = [];
  if (typeof u.freeCash !== 'number') u.freeCash = 30;
  if (!Array.isArray(u.freeCashHistory)) {
    u.freeCashHistory = [
      { id: 'fc_welcome', label: 'Welcome Free Cash', amount: 30, ts: Date.now() - 86400000 },
    ];
  }
  if (!u.prefs) u.prefs = defaultPrefs();
  if (typeof u.lastRewardAt !== 'number') u.lastRewardAt = 0;
  return u;
}

const wrap = f => (req, res) => {
  try {
    f(req, res);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

const resolveTokenUser = (token) => {
  if (!token) return null;
  const legacyPhone = db.sessions[token];
  if (legacyPhone && db.users[legacyPhone]) return ensureUserShape(db.users[legacyPhone]);
  const signed = verifySigned('sw1', token);
  if (!signed?.phone) return null;
  if (!db.users[signed.phone]) {
    db.users[signed.phone] = ensureUserShape({
      phone: signed.phone,
      name: signed.name || 'Swiggyy User',
      addresses: defaultAddresses(),
      favorites: [],
      freeCash: 30,
      freeCashHistory: [
        { id: 'fc_welcome', label: 'Welcome Free Cash', amount: 30, ts: Date.now() },
      ],
      prefs: defaultPrefs(),
      lastRewardAt: 0,
    });
  }
  return ensureUserShape(db.users[signed.phone]);
};

const auth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '').trim();
  const user = resolveTokenUser(token);
  if (!user) return res.status(401).json({ error: 'Please log in again' });
  req.user = user;
  next();
};

const optionalAuth = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '').trim();
  const user = resolveTokenUser(token);
  if (user) req.user = user;
  next();
};

const status = o => (o.cancelled ? -1 : Math.min(4, Math.floor((Date.now() - o.createdAt) / 6000)));
const view = o => ({ ...o, status: status(o) });

function get99StoreItems() {
  const out = [];
  for (const r of restaurants) {
    for (const m of r.menu) {
      if (m.is99) {
        out.push({
          ...m,
          rid: r.id,
          rname: r.name,
          eta: r.eta,
          etaRange: r.etaRange,
        });
      }
    }
  }
  return out.sort((a, b) => a.price - b.price);
}

function quote(items = [], coupon = '', tip = 0, useFreeCash = false, availableFreeCash = 30) {
  let sub = 0;
  let mrpTotal = 0;
  let rid = null;
  let vertical = 'food';
  let all99 = true;
  const lines = [];

  for (const { id, qty } of items) {
    const m = ITEMS[id];
    const q = Math.floor(+qty);
    if (!m || q < 1) throw new Error('Invalid item in cart');
    if (rid && rid !== m.rid) throw new Error('Items must be from the same store or restaurant');
    rid = m.rid;
    vertical = m.vertical || 'food';
    sub += m.price * q;
    mrpTotal += (m.mrp || m.price) * q;
    if (!m.is99) all99 = false;
    lines.push({
      id,
      name: m.name,
      price: m.price,
      mrp: m.mrp || m.price,
      qty: q,
      veg: !!m.veg,
      is99: !!m.is99,
      visual: m.visual || 'biryani',
    });
  }

  if (!lines.length) throw new Error('Cart is empty');
  const isFreeDel = vertical === 'mart' ? sub >= 99 : (all99 || sub >= 199);
  const del = isFreeDel ? 0 : (vertical === 'mart' ? 20 : 35);
  const plat = vertical === 'mart' ? 4 : 5;
  const gst = Math.round(sub * 0.05);

  let disc = 0;
  let msg = '';
  const code = String(coupon || '').trim().toUpperCase();
  const c = coupons[code];
  if (code && !c) msg = 'That coupon code is not valid';
  else if (c) {
    if (sub < c.min) msg = `Add ₹${c.min - sub} more to use ${code}`;
    else disc = c.pct ? Math.min(Math.round((sub * c.pct) / 100), c.max) : c.flat;
  }

  let freeCashUsed = 0;
  let freeCashMsg = '';
  if (useFreeCash) {
    if (sub < 99) freeCashMsg = `Add ₹${99 - sub} more to unlock Free Cash`;
    else if (availableFreeCash > 0) {
      freeCashUsed = Math.min(availableFreeCash, Math.max(0, sub - disc));
    }
  }

  const parsedTip = [0, 20, 30, 50].includes(+tip) ? +tip : 0;
  const total = Math.max(0, sub + del + plat + gst - disc - freeCashUsed + parsedTip);
  const savings = Math.max(0, mrpTotal - sub) + disc + freeCashUsed + (del === 0 ? 35 : 0);

  return {
    rid,
    rname: lines.length ? ITEMS[lines[0].id].rname : '',
    vertical,
    all99,
    lines,
    sub,
    del,
    plat,
    gst,
    disc,
    coupon: disc > 0 ? code : '',
    freeCashUsed,
    freeCashMsg,
    tip: parsedTip,
    msg,
    savings,
    total,
  };
}

const app = express();
app.use(cors(), express.json());

// Auth (6-digit OTP + SMS/Call channel)
app.post('/api/auth/otp', wrap((req, res) => {
  const { phone, channel = 'sms' } = req.body;
  const cleanPhone = String(phone || '');
  if (!/^[6-9][0-9]{9}$/.test(cleanPhone)) {
    throw new Error('Enter a valid 10-digit mobile number starting with 6-9');
  }
  const otp = String(100000 + crypto.randomInt(900000));
  const exp = Date.now() + 5 * 60000;
  otps.set(cleanPhone, { otp, channel, exp });
  // Stateless signed OTP token works seamlessly across Vercel serverless instances & cold starts
  const otpToken = signPayload('ot1', { phone: cleanPhone, h: hashOtp(cleanPhone, otp), exp });
  res.json({
    message: channel === 'call'
      ? 'Simulated voice call OTP ready (demo only)'
      : 'OTP sent via SMS (demo only, no real SMS)',
    channel,
    digits: 6,
    resendIn: 30,
    demoOtp: otp,
    otpToken,
  });
}));

app.post('/api/auth/verify', wrap((req, res) => {
  const phone = String(req.body.phone || '');
  const otp = String(req.body.otp || '').trim();
  const name = String(req.body.name || '').trim();
  const otpToken = String(req.body.otpToken || '');

  let valid = false;
  if (otpToken) {
    const parsed = verifySigned('ot1', otpToken);
    if (parsed && parsed.phone === phone && safeEq(parsed.h, hashOtp(phone, otp))) {
      valid = true;
    }
  }
  if (!valid) {
    const e = otps.get(phone);
    if (e && e.exp >= Date.now() && safeEq(e.otp, otp)) {
      valid = true;
    }
  }
  if (!valid) {
    throw new Error('That 6-digit code is incorrect or has expired');
  }
  otps.delete(phone);
  if (!db.users[phone]) {
    db.users[phone] = ensureUserShape({
      phone,
      name: name || 'Swiggyy User',
      addresses: defaultAddresses(),
      favorites: [],
      freeCash: 30,
      freeCashHistory: [
        { id: 'fc_welcome', label: 'Welcome Free Cash', amount: 30, ts: Date.now() },
      ],
      prefs: defaultPrefs(),
      lastRewardAt: 0,
    });
  } else {
    ensureUserShape(db.users[phone]);
  }
  const token = signPayload('sw1', {
    phone,
    name: db.users[phone].name,
    iat: Date.now(),
    exp: Date.now() + 30 * 24 * 60 * 60 * 1000,
  });
  db.sessions[token] = phone;
  save();
  res.json({ token, user: db.users[phone] });
}));

// Profile & preferences
app.get('/api/me', auth, (req, res) => res.json(req.user));

app.put('/api/me', auth, wrap((req, res) => {
  if (req.body.name !== undefined) {
    const name = String(req.body.name || '').trim().slice(0, 40);
    if (!name) throw new Error('Name cannot be empty');
    req.user.name = name;
  }
  if (req.body.prefs && typeof req.body.prefs === 'object') {
    req.user.prefs = { ...defaultPrefs(), ...req.user.prefs, ...req.body.prefs };
  }
  save();
  res.json(req.user);
}));

// Saved addresses CRUD
app.get('/api/addresses', auth, (req, res) => res.json(req.user.addresses));

app.post('/api/addresses', auth, wrap((req, res) => {
  const { label = 'Other', address, landmark = '', city = 'Nashik', pincode = '', isDefault = true } = req.body;
  if (!String(address || '').trim()) throw new Error('Enter a complete address');
  const item = {
    id: 'addr_' + crypto.randomBytes(4).toString('hex'),
    label: String(label).slice(0, 20),
    address: String(address).trim().slice(0, 180),
    landmark: String(landmark).trim().slice(0, 80),
    city: String(city).trim().slice(0, 40),
    pincode: String(pincode).trim().slice(0, 10),
    isDefault: !!isDefault,
  };
  if (item.isDefault) req.user.addresses.forEach(a => (a.isDefault = false));
  req.user.addresses.unshift(item);
  save();
  res.status(201).json(req.user.addresses);
}));

app.put('/api/addresses/:id', auth, wrap((req, res) => {
  const target = req.user.addresses.find(a => a.id === req.params.id);
  if (!target) throw new Error('Address not found');
  if (req.body.isDefault) {
    req.user.addresses.forEach(a => (a.isDefault = a.id === target.id));
  }
  ['label', 'address', 'landmark', 'city', 'pincode'].forEach(k => {
    if (req.body[k] !== undefined) target[k] = String(req.body[k]).trim();
  });
  save();
  res.json(req.user.addresses);
}));

app.delete('/api/addresses/:id', auth, wrap((req, res) => {
  if (req.user.addresses.length <= 1) throw new Error('Keep at least one saved address');
  req.user.addresses = req.user.addresses.filter(a => a.id !== req.params.id);
  if (!req.user.addresses.some(a => a.isDefault)) req.user.addresses[0].isDefault = true;
  save();
  res.json(req.user.addresses);
}));

app.get('/api/locations/search', (req, res) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  const list = q
    ? popularAreas.filter(a => (a.label + ' ' + a.detail + ' ' + a.pincode).toLowerCase().includes(q))
    : popularAreas;
  res.json(list);
});

// Favorites
app.post('/api/favorites/:rid', auth, wrap((req, res) => {
  const rid = req.params.rid;
  if (!restaurants.some(r => r.id === rid)) throw new Error('Restaurant not found');
  const idx = req.user.favorites.indexOf(rid);
  if (idx >= 0) req.user.favorites.splice(idx, 1);
  else req.user.favorites.push(rid);
  save();
  res.json({ favorites: req.user.favorites, saved: idx < 0 });
}));

// Home aggregate endpoint
app.get('/api/home', optionalAuth, (req, res) => {
  const summaries = restaurants.map(({ menu, ...r }) => r);
  const ninetyNineItems = get99StoreItems();
  res.json({
    flashDeal: {
      headline: 'GET',
      highlight: '80% OFF',
      sub: 'On top restaurants near you',
      durationSec: 19 * 60 + 19,
    },
    promos,
    mindCategories,
    dealRestaurants: summaries.filter(r => r.discountPct >= 25),
    ninetyNinePreview: ninetyNineItems.slice(0, 8),
    freeCash: req.user ? req.user.freeCash : 30,
    martEta: 11,
    coupons: Object.entries(coupons).map(([code, val]) => ({ code, ...val })),
  });
});

// Restaurants list with extended filters (tabs + segmented filter)
app.get('/api/restaurants', (req, res) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  const cu = String(req.query.cuisine || '');
  const vegOnly = req.query.veg === '1';
  const tab = String(req.query.tab || 'all');
  const seg = String(req.query.filter || ''); // min100 | fast

  let list = restaurants.filter(r => {
    if (cu && !r.cuisines.includes(cu)) return false;
    if (vegOnly && !r.veg && !r.menu.some(m => m.veg)) return false;
    if (tab === '99store' && !r.menu.some(m => m.is99)) return false;
    if (tab === 'offers' && r.discountPct < 40) return false;
    if (tab === 'party' && !r.isParty) return false;
    if (tab === 'bolt' && !r.isBolt) return false;
    if (tab === 'train' && !r.isTrain) return false;
    if (tab === 'eatright' && !r.isEatRight) return false;
    if (seg === 'min100' && r.maxDisc < 100 && r.discountPct < 50) return false;
    if (seg === 'fast' && r.eta > 25) return false;
    if (q) {
      const hay = (r.name + ' ' + r.cuisines.join(' ') + ' ' + r.menu.map(m => m.name).join(' ')).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (seg === 'fast') list = [...list].sort((a, b) => a.eta - b.eta);
  else if (seg === 'min100') list = [...list].sort((a, b) => b.maxDisc - a.maxDisc);

  res.json(list.map(({ menu, ...r }) => ({ ...r, vegCount: menu.filter(m => m.veg).length })));
});

app.get('/api/restaurants/:id', (req, res) => {
  const r = restaurants.find(x => x.id === req.params.id);
  r ? res.json(r) : res.status(404).json({ error: 'Restaurant not found' });
});

app.get('/api/99store', (req, res) => {
  const vegOnly = req.query.veg === '1';
  const items = get99StoreItems().filter(i => !vegOnly || i.veg);
  res.json(items);
});

app.get('/api/eatright', (req, res) => {
  const maxCal = Number(req.query.maxCal || 999);
  const items = [];
  for (const r of restaurants) {
    for (const m of r.menu) {
      if ((r.isEatRight || m.calories <= 360 || m.protein >= 18) && m.calories <= maxCal) {
        items.push({ ...m, rid: r.id, rname: r.name, eta: r.eta });
      }
    }
  }
  res.json(items.sort((a, b) => b.protein - a.protein));
});

// BiteMart (Quick-Commerce Grocery vertical)
app.get('/api/mart', (req, res) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  const cat = String(req.query.cat || 'all');
  const vegOnly = req.query.veg === '1';
  const items = martItems.filter(i =>
    (cat === 'all' || i.cat === cat) &&
    (!vegOnly || i.veg) &&
    (!q || i.name.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q))
  );
  res.json({ eta: 11, categories: martCategories, items });
});

// Dineout vertical & bookings
app.get('/api/dineout', (req, res) => {
  const vegOnly = req.query.veg === '1';
  const q = String(req.query.q || '').toLowerCase().trim();
  res.json(
    dineoutVenues.filter(v =>
      (!vegOnly || v.veg) &&
      (!q || (v.name + ' ' + v.cuisine + ' ' + v.area).toLowerCase().includes(q))
    )
  );
});

app.get('/api/bookings', auth, (req, res) => {
  res.json(db.bookings.filter(b => b.phone === req.user.phone));
});

app.post('/api/bookings', auth, wrap((req, res) => {
  const { venueId, slot, guests = 2, date = new Date().toISOString().slice(0, 10) } = req.body;
  const venue = dineoutVenues.find(v => v.id === venueId);
  if (!venue) throw new Error('Venue not found');
  if (!slot) throw new Error('Choose a time slot');
  const booking = {
    id: 'DT' + (10000 + crypto.randomInt(89999)),
    phone: req.user.phone,
    venueId: venue.id,
    venueName: venue.name,
    area: venue.area,
    offer: venue.offer,
    slot,
    guests: Math.min(12, Math.max(1, Number(guests) || 2)),
    date,
    createdAt: Date.now(),
  };
  db.bookings.unshift(booking);
  save();
  res.status(201).json(booking);
}));

app.delete('/api/bookings/:id', auth, wrap((req, res) => {
  db.bookings = db.bookings.filter(b => !(b.id === req.params.id && b.phone === req.user.phone));
  save();
  res.json({ ok: true });
}));

// Food on Train
app.get('/api/train/stations', (req, res) => res.json(trainStations));

// Coupons list
app.get('/api/coupons', (req, res) => {
  res.json(Object.entries(coupons).map(([code, val]) => ({ code, ...val })));
});

// Rewards (WIN UP TO ₹1000)
app.post('/api/rewards/spin', auth, wrap((req, res) => {
  const cooldownMs = 60 * 1000; // 1 min cooldown for demo playability
  const elapsed = Date.now() - (req.user.lastRewardAt || 0);
  if (elapsed < cooldownMs) {
    throw new Error(`Try again in ${Math.ceil((cooldownMs - elapsed) / 1000)}s`);
  }
  const prizes = [20, 30, 50, 75, 100, 150, 250, 500, 1000];
  const weights = [26, 22, 18, 12, 10, 6, 3, 2, 1];
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = crypto.randomInt(sum);
  let prize = 30;
  for (let i = 0; i < prizes.length; i++) {
    r -= weights[i];
    if (r < 0) {
      prize = prizes[i];
      break;
    }
  }
  req.user.freeCash += prize;
  req.user.lastRewardAt = Date.now();
  req.user.freeCashHistory.unshift({
    id: 'fc_' + crypto.randomBytes(4).toString('hex'),
    label: `Lucky Spin Win`,
    amount: prize,
    ts: Date.now(),
  });
  save();
  res.json({ prize, freeCash: req.user.freeCash, history: req.user.freeCashHistory.slice(0, 15) });
}));

// 2026 Recap / How India Swiggyy'd
app.get('/api/recap', optionalAuth, (req, res) => {
  const orders = req.user ? db.orders.filter(o => o.phone === req.user.phone && !o.cancelled) : [];
  const totalOrders = orders.length;
  const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);
  const dishCounts = {};
  orders.forEach(o => o.lines.forEach(l => (dishCounts[l.name] = (dishCounts[l.name] || 0) + l.qty)));
  const topDish = Object.entries(dishCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Chicken Dum Biryani';
  const totalSaved = orders.reduce((s, o) => s + (o.disc || 0) + (o.freeCashUsed || 0) + (o.del === 0 ? 35 : 0), 0);

  res.json({
    year: 2026,
    userName: req.user?.name || 'Foodie Explorer',
    totalOrders: totalOrders || 1,
    totalSpent: totalSpent || 966,
    totalSaved: totalSaved || 145,
    topDish,
    topCuisine: 'Biryani & North Indian',
    fastestDelivery: '11 mins',
    badge: totalOrders >= 5 ? 'Golden Foodie' : totalOrders >= 2 ? 'Regular Craver' : 'Rising Foodie',
    indiaStats: [
      { label: 'Biryani ordered every min', value: '142 plates' },
      { label: 'Most loved late-night snack', value: 'Cheese Fries' },
      { label: 'Fastest Bolt delivery', value: '9 mins' },
    ],
  });
});

// Cart quote & orders
app.post('/api/quote', optionalAuth, wrap((req, res) => {
  const freeCashAvail = req.user ? req.user.freeCash : 30;
  res.json(quote(req.body.items, req.body.coupon, req.body.tip, !!req.body.useFreeCash, freeCashAvail));
}));

app.post('/api/orders', auth, wrap((req, res) => {
  const q = quote(req.body.items, req.body.coupon, req.body.tip, !!req.body.useFreeCash, req.user.freeCash);
  const address = String(req.body.address || '').trim();
  if (!address) throw new Error('Choose a delivery address');
  if (q.freeCashUsed > 0) {
    req.user.freeCash = Math.max(0, req.user.freeCash - q.freeCashUsed);
    req.user.freeCashHistory.unshift({
      id: 'fc_' + crypto.randomBytes(4).toString('hex'),
      label: 'Used on Order',
      amount: -q.freeCashUsed,
      ts: Date.now(),
    });
  }
  const o = {
    id: (q.vertical === 'mart' ? 'BM' : 'BD') + (100000 + crypto.randomInt(899999)),
    phone: req.user.phone,
    ...q,
    address,
    instructions: String(req.body.instructions || '').trim().slice(0, 120),
    trainInfo: req.body.trainInfo || null,
    createdAt: Date.now(),
    cancelled: false,
    rider: RIDERS[crypto.randomInt(RIDERS.length)],
  };
  db.orders.unshift(o);
  save();
  res.status(201).json(view(o));
}));

app.get('/api/orders', auth, (req, res) =>
  res.json(db.orders.filter(o => o.phone === req.user.phone).map(view))
);

const mine = (req, res) => {
  const o = db.orders.find(x => x.id === req.params.id && x.phone === req.user.phone);
  if (!o) res.status(404).json({ error: 'Order not found' });
  return o;
};

app.get('/api/orders/:id', auth, (req, res) => {
  const o = mine(req, res);
  if (o) res.json(view(o));
});

app.post('/api/orders/:id/cancel', auth, (req, res) => {
  const o = mine(req, res);
  if (!o) return;
  if (status(o) > 1) return res.status(400).json({ error: 'This order can no longer be cancelled' });
  o.cancelled = true;
  if (o.freeCashUsed > 0) {
    req.user.freeCash += o.freeCashUsed;
    req.user.freeCashHistory.unshift({
      id: 'fc_' + crypto.randomBytes(4).toString('hex'),
      label: `Refund · ${o.id}`,
      amount: o.freeCashUsed,
      ts: Date.now(),
    });
  }
  save();
  res.json(view(o));
});

app.post('/api/orders/:id/reorder', auth, (req, res) => {
  const o = mine(req, res);
  if (!o) return;
  const items = o.lines
    .map(l => {
      const m = ITEMS[l.id];
      return m ? { id: l.id, name: m.name, price: m.price, mrp: m.mrp || m.price, veg: !!m.veg, is99: !!m.is99, qty: l.qty, visual: m.visual || 'biryani' } : null;
    })
    .filter(Boolean);
  res.json({ rid: o.rid, rname: o.rname || (items[0] && ITEMS[items[0].id]?.rname) || 'Restaurant', vertical: o.vertical || 'food', items });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'swiggyy-api', time: Date.now() });
});

app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Serve built React SPA locally in single-server production mode (Vercel CDN serves client/dist directly)
const CLIENT_DIST = path.resolve(__dirname, '..', 'client', 'dist');
if (!process.env.VERCEL && fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 5000;
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () =>
    console.log('Swiggyy API on http://localhost:' + PORT)
  );
}

export default app;
