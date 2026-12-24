import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../store';

const NAV_ITEMS = [
  { to: '/', label: 'Food', icon: '🍲', end: true },
  { to: '/bolt', label: 'Bolt', icon: '⚡', sub: '15' },
  { to: '/99store', label: '99 store', icon: '99', textIcon: true },
  { to: '/eatright', label: 'EatRight', icon: '💚' },
  { to: '/reorder', label: 'Reorder', icon: '↻', textIcon: true },
];

export function BottomNav() {
  const { setModal, count, subtotal, cart } = useApp();
  const loc = useLocation();
  const hideCartBar = loc.pathname === '/cart' || loc.pathname === '/location';

  return (
    <>
      {count > 0 && !hideCartBar && (
        <Link to="/cart" className="cbar-float" aria-label={`View cart with ${count} items totaling ${subtotal} rupees`}>
          <div>
            <b>{count} item{count > 1 ? 's' : ''} · ₹{subtotal}</b>
            <div className="cbar-sub">{cart.rname || (cart.vertical === 'mart' ? 'BiteMart 11 mins' : 'Swiggyy')}</div>
          </div>
          <span className="cbar-cta">View Cart ›</span>
        </Link>
      )}
      <nav className="bnav" aria-label="Main navigation">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `bnav-item ${isActive ? 'on' : ''}`}
          >
            <span className={`bnav-ico ${item.textIcon ? 'txt' : ''}`} aria-hidden="true">
              {item.icon}
              {item.sub && <i className="bnav-bolt">{item.sub}</i>}
            </span>
            <span className="bnav-lbl">{item.label}</span>
          </NavLink>
        ))}
        <button className="bnav-win" onClick={() => setModal('reward')} aria-label="Win up to 1000 rupees">
          <span className="win-top">WIN UP TO</span>
          <span className="win-amt">₹1000</span>
        </button>
      </nav>
    </>
  );
}
