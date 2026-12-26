import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useApp } from '../store';
import { useCountdown } from '../hooks/useCountdown';
import { VerticalTabs } from '../components/VerticalTabs';
import { BrandMark, FoodVisual, VegIcon } from '../components/FoodVisual';
import { ItemStepper } from '../components/ItemStepper';

const SUB_TABS = [
  { id: 'all', label: 'All', icon: '⊞' },
  { id: '99store', label: '99 Store', icon: '99', text: true },
  { id: 'offers', label: 'Offers', icon: '🏷️' },
  { id: 'party', label: 'Party', icon: '🎉' },
  { id: 'bolt', label: 'Bolt', icon: '⚡', badge: '15 MIN' },
  { id: 'train', label: 'Food on Train', icon: '🚆' },
];

const PLACEHOLDERS = ["Try 'Biryani'", "Try 'Pizza'", "Try 'Masala Dosa'", "Try 'Rolls'", "Try 'Ice Cream'"];

export default function Home() {
  const nav = useNavigate();
  const {
    activeAddress,
    favorites,
    toggleFavorite,
    freeCash,
    vegOnly,
    setVegOnly,
    seenExplore,
    setSeenExplore,
    notifPerm,
    setModal,
    voiceQuery,
    setVoiceQuery,
  } = useApp();

  const [homeData, setHomeData] = useState(null);
  const [q, setQ] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [subTab, setSubTab] = useState('all');
  const [segFilter, setSegFilter] = useState('min100'); // min100 | fast
  const [phIdx, setPhIdx] = useState(0);
  const [sticky, setSticky] = useState(false);
  const [err, setErr] = useState('');

  const scrollerRef = useRef(null);
  const flashTimer = useCountdown(19 * 60 + 19, true);

  // Cycling search placeholder
  useEffect(() => {
    const t = setInterval(() => setPhIdx(i => (i + 1) % PLACEHOLDERS.length), 2400);
    return () => clearInterval(t);
  }, []);

  // Sync voice query
  useEffect(() => {
    if (voiceQuery) {
      setQ(voiceQuery);
      setVoiceQuery('');
    }
  }, [voiceQuery, setVoiceQuery]);

  // Ask notification permission once gently after landing on Home (mirrors Screenshot 4!)
  useEffect(() => {
    if (seenExplore && notifPerm === null) {
      const t = setTimeout(() => setModal('notif'), 700);
      return () => clearTimeout(t);
    }
  }, [seenExplore, notifPerm, setModal]);

  // Load Home aggregate & full restaurant catalog once (cached) for 0ms instant filtering
  const [allRestaurants, setAllRestaurants] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    api('/home', { cacheTtl: 60000 })
      .then(d => { if (alive) setHomeData(d); })
      .catch(() => {});
    api('/restaurants', { cacheTtl: 60000 })
      .then(d => { if (alive) { setAllRestaurants(d); setErr(''); } })
      .catch(e => { if (alive) setErr(e.message); });
    return () => { alive = false; };
  }, [reloadKey]);

  // Instant 0ms client-side filtering via useMemo (no artificial delay or flicker!)
  const restaurants = useMemo(() => {
    if (!allRestaurants) return null;
    const ql = q.trim().toLowerCase();
    let list = allRestaurants.filter(r => {
      if (cuisine && !r.cuisines.includes(cuisine)) return false;
      if (vegOnly && !r.veg && !(r.vegCount > 0)) return false;
      if (subTab === '99store' && !homeData?.ninetyNinePreview?.some(i => i.rid === r.id) && r.maxDisc < 40 && !r.offer?.includes('99') && r.forTwo > 300) return false;
      if (subTab === 'offers' && r.discountPct < 40) return false;
      if (subTab === 'party' && !r.isParty) return false;
      if (subTab === 'bolt' && !r.isBolt) return false;
      if (subTab === 'train' && !r.isTrain) return false;
      if (segFilter === 'min100' && r.maxDisc < 100 && r.discountPct < 50) return false;
      if (segFilter === 'fast' && r.eta > 25) return false;
      if (ql && !(r.name + ' ' + r.cuisines.join(' ') + ' ' + (r.offer || '')).toLowerCase().includes(ql)) return false;
      return true;
    });
    if (segFilter === 'fast') list = [...list].sort((a, b) => a.eta - b.eta);
    else if (segFilter === 'min100') list = [...list].sort((a, b) => b.maxDisc - a.maxDisc);
    return list;
  }, [allRestaurants, q, cuisine, vegOnly, subTab, segFilter, homeData]);

  // Keep search accurate for dish names by syncing server search on typed query (debounced + AbortController)
  const [serverDishHits, setServerDishHits] = useState(null);
  useEffect(() => {
    const trimmed = q.trim();
    if (!trimmed) { setServerDishHits(null); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      const params = new URLSearchParams({
        q: trimmed,
        cuisine,
        veg: vegOnly ? '1' : '0',
        tab: subTab,
        filter: segFilter,
      });
      api('/restaurants?' + params.toString(), { signal: ctrl.signal })
        .then(d => { setServerDishHits(d); setErr(''); })
        .catch(e => { if (e.name !== 'AbortError') setErr(e.message); });
    }, 150);
    return () => { ctrl.abort(); clearTimeout(t); };
  }, [q, cuisine, vegOnly, subTab, segFilter]);

  const visibleRestaurants = q.trim() && serverDishHits ? serverDishHits : restaurants;

  // Sticky white sub-tab bar on scroll (mirrors Screenshot 8!)
  const onScroll = (e) => {
    setSticky(e.currentTarget.scrollTop > 220);
  };

  const dealCards = useMemo(() => {
    if (!allRestaurants) return [];
    const pool = vegOnly ? allRestaurants.filter(r => r.veg || r.vegCount > 0) : allRestaurants;
    if (segFilter === 'fast') return [...pool].sort((a, b) => a.eta - b.eta).slice(0, 8);
    return [...pool].sort((a, b) => b.maxDisc - a.maxDisc).slice(0, 8);
  }, [allRestaurants, segFilter, vegOnly]);

  const hasActiveFilters = !!(q.trim() || cuisine || vegOnly || subTab !== 'all');
  const resetFilters = () => { setQ(''); setCuisine(''); setSubTab('all'); setVegOnly(false); };

  const handleSubTab = (id) => {
    if (id === 'train') return nav('/train');
    setSubTab(id);
  };

  const showDealsSection = !q.trim() && !cuisine && subTab === 'all';

  return (
    <div className="screen home-screen" ref={scrollerRef} onScroll={onScroll}>
      {/* Screenshot 6: Dark "Explore all categories!" onboarding transition overlay */}
      {!seenExplore && (
        <div className="explore-splash" role="dialog" aria-modal="true" aria-label="Explore all categories">
          <div className="es-top">
            <VerticalTabs
              active="food"
              dark
              onSelect={(tab) => {
                setSeenExplore(true);
                if (tab.id !== 'food') nav(tab.path);
              }}
            />
            <div className="es-copy">
              <h2>Explore all categories!</h2>
              <p>Or pickup where you&apos;ve left off</p>
              <button className="es-btn" onClick={() => setSeenExplore(true)}>Continue to Food</button>
            </div>
          </div>
          <div className="es-bottom">
            <BrandMark size={44} />
            <div className="es-wm">bitemart</div>
            <span>11 min groceries · live below</span>
          </div>
        </div>
      )}

      {/* Sticky white sub-tab bar on scroll (Screenshot 8) */}
      {sticky && (
        <div className="sticky-subtabs">
          <div className="subtabs-row light">
            {SUB_TABS.map(t => (
              <button
                key={t.id}
                className={`subtab ${subTab === t.id ? 'on' : ''}`}
                onClick={() => handleSubTab(t.id)}
              >
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Screenshot 7: Dark Festive Hero Section */}
      <div className="home-hero">
        <header className="top-bar dark">
          <button className="loc-pill" onClick={() => nav('/location')}>
            <div className="loc-l1"><b>{activeAddress.label}</b> <span>›</span></div>
            <div className="loc-l2">{activeAddress.address}</div>
          </button>
          <div className="top-right">
            <button className="recap-badge" onClick={() => setModal('recap')} aria-label="Open 2026 Recap">
              <span>HOW INDIA</span>
              <b>SWIGGYY&apos;D</b>
            </button>
            <button className="menu-circle" onClick={() => setModal('menu')} aria-label="Open menu">☰</button>
          </div>
        </header>

        <VerticalTabs active="food" dark />

        <div className="search-veg-row">
          <div className="search-pill">
            <span className="sp-ico" aria-hidden="true">🔍</span>
            <input
              type="search"
              placeholder={PLACEHOLDERS[phIdx]}
              aria-label="Search restaurants or dishes"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
            {q && (
              <button className="sp-clear" onClick={() => setQ('')} aria-label="Clear search">✕</button>
            )}
            <span className="sp-div" aria-hidden="true" />
            <button className="sp-mic" onClick={() => setModal('voice')} aria-label="Voice search">🎙️</button>
          </div>

          <button
            className={`veg-box ${vegOnly ? 'on' : ''}`}
            onClick={() => setVegOnly(!vegOnly)}
            aria-pressed={vegOnly}
            aria-label="Pure veg filter"
          >
            <span className="veg-lbl">VEG</span>
            <span className="veg-switch"><i /></span>
          </button>
        </div>

        <div className="subtabs-row dark" role="tablist" aria-label="Food categories">
          {SUB_TABS.map(t => (
            <button
              key={t.id}
              role="tab"
              aria-selected={subTab === t.id}
              className={`subtab ${subTab === t.id ? 'on' : ''}`}
              onClick={() => handleSubTab(t.id)}
            >
              <span className={`st-ico ${t.text ? 'txt' : ''}`} aria-hidden="true">
                {t.icon}
                {t.badge && <em className="st-badge">{t.badge}</em>}
              </span>
              <span className="st-lbl">{t.label}</span>
            </button>
          ))}
        </div>

        {showDealsSection && (
          <button className="flash-banner" onClick={() => setSubTab('offers')}>
            <span className="fb-art left" aria-hidden="true">🧁</span>
            <div className="fb-center">
              <div className="fb-get">GET</div>
              <div className="fb-off">80% OFF</div>
              <div className="fb-timer">
                <span className="ft-lbl">⏱ Ends In</span>
                <span className="ft-val">{flashTimer.hhmmss}</span>
              </div>
            </div>
            <span className="fb-art right" aria-hidden="true">🍕</span>
          </button>
        )}
      </div>

      {/* White Feed Body */}
      <div className="home-feed">
        {/* Promo Brand Carousel */}
        {showDealsSection && homeData?.promos && (
          <div className="hscroll promos-row">
            {homeData.promos.map(p => (
              <div key={p.id} className="promo-card" style={{ background: p.bg }}>
                <div className="promo-left">
                  <span className="promo-brand" style={{ color: p.accent }}>{p.brand}</span>
                  <h3>{p.title}</h3>
                  <p>{p.subtitle}</p>
                  <button
                    className="promo-cta"
                    style={{ background: p.accent }}
                    onClick={() => p.rid ? nav('/restaurant/' + p.rid) : nav(p.route)}
                  >
                    {p.cta}
                  </button>
                  <span className="promo-tag">*{p.tag}</span>
                </div>
                <div className="promo-art">
                  <FoodVisual type={p.visual} size="sm" round />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Segmented Toggle: MIN Rs. 100 OFF | FAST DELIVERY */}
        <div className="seg-toggle" role="tablist" aria-label="Deal filter">
          <button
            role="tab"
            aria-selected={segFilter === 'min100'}
            className={segFilter === 'min100' ? 'on' : ''}
            onClick={() => setSegFilter('min100')}
          >
            MIN Rs. 100 OFF
          </button>
          <button
            role="tab"
            aria-selected={segFilter === 'fast'}
            className={segFilter === 'fast' ? 'on' : ''}
            onClick={() => setSegFilter('fast')}
          >
            FAST DELIVERY
          </button>
        </div>

        {/* Horizontal Restaurant Deal Cards (Screenshots 7 & 8) */}
        {showDealsSection && dealCards.length > 0 && (
          <div className="hscroll deal-row">
            {dealCards.map(r => {
              const fav = favorites.includes(r.id);
              return (
                <div key={r.id} className="deal-card">
                  <div className="dc-img-wrap">
                    <Link to={`/restaurant/${r.id}`}>
                      <FoodVisual type={r.visual} size="md">
                        <div className="dc-scrim">
                          <div>
                            <b>{r.dealTop}</b>
                            <span>{r.dealSub}</span>
                          </div>
                          {r.isAd && <em className="ad-tag">AD</em>}
                        </div>
                      </FoodVisual>
                    </Link>
                    <button
                      className={`fav-btn ${fav ? 'on' : ''}`}
                      onClick={() => toggleFavorite(r.id)}
                      aria-label={fav ? `Remove ${r.name} from favorites` : `Save ${r.name} to favorites`}
                    >
                      {fav ? '♥' : '♡'}
                    </button>
                  </div>
                  <Link to={`/restaurant/${r.id}`} className="dc-meta">
                    <b className="trunc">{r.name}</b>
                    <div className="dc-rating">
                      <span className="star-dot">★</span> {r.rating} · {r.etaRange}
                    </div>
                    <span className="mu trunc">{r.cuisines[0]}</span>
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick 99 Store dishes preview when user selects 99 Store sub-tab */}
        {subTab === '99store' && homeData?.ninetyNinePreview?.length > 0 && (
          <section className="store99-card">
            <div className="s99-head">
              <div>
                <div className="s99-logo"><span>99</span> store</div>
                <p className="s99-sub">✔ Quick-add ₹99 dishes right here</p>
              </div>
              <Link to="/99store" className="view-all">View All ›</Link>
            </div>
            <div className="hscroll s99-row">
              {homeData.ninetyNinePreview.map(item => (
                <div key={item.id} className="s99-item">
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
                    <div className="s99-price"><del>₹{item.mrp}</del><mark>₹{item.price}</mark></div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Screenshot 8: 99 Store Dedicated Section */}
        {showDealsSection && homeData?.ninetyNinePreview?.length > 0 && (
          <section className="store99-card">
            <div className="s99-head">
              <div>
                <div className="s99-logo"><span>99</span> store</div>
                <p className="s99-sub">✔ Meals at <b>₹99 + Free Delivery</b></p>
              </div>
              <Link to="/99store" className="view-all">View All ›</Link>
            </div>
            <div className="hscroll s99-row">
              {homeData.ninetyNinePreview.map(item => (
                <div key={item.id} className="s99-item">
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
                    <div className="mu trunc">{item.rname}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Screenshot 8: Free Cash ₹30 Wallet Banner */}
        <button className="freecash-banner" onClick={() => setModal('reward')}>
          <div>
            <b>Use your Free Cash : ₹{freeCash}</b>
            <span>Applies on orders above ₹99</span>
          </div>
          <div className="coin-3d" aria-hidden="true">₹</div>
        </button>

        {/* Screenshot 8: What's on your mind? */}
        {homeData?.mindCategories && (
          <section className="mind-sec">
            <div className="row">
              <h3>What&apos;s on your mind?</h3>
              {cuisine && <button className="clear-link" onClick={() => setCuisine('')}>Clear ({cuisine})</button>}
            </div>
            <div className="hscroll mind-row">
              {homeData.mindCategories.map(c => (
                <button
                  key={c.id}
                  className={`mind-item ${cuisine === c.id ? 'on' : ''}`}
                  onClick={() => setCuisine(cuisine === c.id ? '' : c.id)}
                >
                  <FoodVisual type={c.visual} size="xs" round />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Full Restaurant Feed */}
        <section className="all-rest-sec">
          <div className="row">
            <h3>
              {q ? `Results for "${q}"` : cuisine ? `${cuisine} places` : subTab === 'all' ? 'All restaurants nearby' : `${SUB_TABS.find(t => t.id === subTab)?.label} picks`}
            </h3>
            <div className="row2" style={{ gap: 8 }}>
              {hasActiveFilters && <button className="clear-link" onClick={resetFilters}>Clear all</button>}
              {visibleRestaurants && <span className="mu">{visibleRestaurants.length} open</span>}
            </div>
          </div>

          {err && (
            <div className="err-box" role="alert">
              <span>{err}</span>
              <button className="chip" onClick={() => setReloadKey(k => k + 1)}>Retry</button>
            </div>
          )}
          {!visibleRestaurants && !err && (
            <div className="skel-list">
              {[1, 2, 3].map(i => <div key={i} className="skel-card" />)}
            </div>
          )}
          {visibleRestaurants && !visibleRestaurants.length && (
            <div className="empty compact">
              <span aria-hidden="true">🍽️</span>
              <h3>No matching restaurants</h3>
              <p className="mu">Try clearing filters or switching off Pure Veg.</p>
              <button className="btn lnk" onClick={resetFilters}>Reset filters</button>
            </div>
          )}

          <div className="rest-grid">
          {visibleRestaurants?.map(r => {
            const fav = favorites.includes(r.id);
            return (
              <div key={r.id} className="rest-card">
                <Link to={`/restaurant/${r.id}`} className="rest-card-link">
                  <div className="rc-art">
                    <FoodVisual type={r.visual} size="sm" />
                    <span className="rc-offer">{r.dealTop}</span>
                  </div>
                  <div className="rc-body">
                    <div className="row">
                      <b className="trunc">{r.name}</b>
                      <span className="rt">★ {r.rating}</span>
                    </div>
                    <div className="mu">{r.etaRange} · ₹{r.forTwo} for two</div>
                    <div className="mu trunc">{r.cuisines.join(', ')}</div>
                    <div className="rc-badges">
                      {r.isBolt && <span className="mini-tag bolt">⚡ 15 Min</span>}
                      {r.veg && <span className="mini-tag veg">Pure Veg</span>}
                      {r.isEatRight && <span className="mini-tag healthy">EatRight</span>}
                      {r.isAd && <span className="mini-tag ad">AD</span>}
                    </div>
                  </div>
                </Link>
                <button
                  className={`fav-inline ${fav ? 'on' : ''}`}
                  onClick={() => toggleFavorite(r.id)}
                  aria-label={fav ? `Remove ${r.name} from favorites` : `Save ${r.name}`}
                >
                  {fav ? '♥' : '♡'}
                </button>
              </div>
            );
          })}
          </div>
        </section>
      </div>
    </div>
  );
}
