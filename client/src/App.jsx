import { useState } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useApp } from './store';
import { BottomNav } from './components/BottomNav';
import { GlobalModals } from './components/FeatureModals';

import Login from './pages/Login';
import Location from './pages/Location';
import Home from './pages/Home';
import Mart from './pages/Mart';
import Dineout from './pages/Dineout';
import Restaurant from './pages/Restaurant';
import Cart from './pages/Cart';
import Orders, { Track } from './pages/Orders';
import Account from './pages/Account';
import { Bolt, EatRight, FoodOnTrain, Reorder, Store99 } from './pages/Collections';

function Shell({ withNav = true }) {
  const { isAllowed, ready } = useApp();
  if (!ready) return <p className="pad mu center">Loading Swiggyy…</p>;
  if (!isAllowed) return <Navigate to="/login" replace />;
  return (
    <>
      <Outlet />
      {withNav && <BottomNav />}
    </>
  );
}

export default function App() {
  const [wide, setWide] = useState(() => {
    try { return localStorage.getItem('bd_wide') === '1'; } catch { return false; }
  });

  const toggleWide = () => {
    setWide(v => {
      const next = !v;
      try { localStorage.setItem('bd_wide', next ? '1' : '0'); } catch {}
      return next;
    });
  };

  return (
    <div className={`stage ${wide ? 'stage-wide' : ''}`}>
      <button
        className="view-toggle"
        onClick={toggleWide}
        aria-pressed={wide}
        title="Switch between Mobile and Desktop responsive preview"
      >
        {wide ? '📱 Mobile View' : '💻 Desktop View'}
      </button>
      <div className={`phone ${wide ? 'wide' : ''}`}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Shell withNav={false} />}>
            <Route path="/location" element={<Location />} />
          </Route>
          <Route element={<Shell withNav={true} />}>
            <Route path="/" element={<Home />} />
            <Route path="/mart" element={<Mart />} />
            <Route path="/dineout" element={<Dineout />} />
            <Route path="/99store" element={<Store99 />} />
            <Route path="/bolt" element={<Bolt />} />
            <Route path="/eatright" element={<EatRight />} />
            <Route path="/reorder" element={<Reorder />} />
            <Route path="/train" element={<FoodOnTrain />} />
            <Route path="/restaurant/:id" element={<Restaurant />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<Track />} />
            <Route path="/account" element={<Account />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <GlobalModals />
      </div>
    </div>
  );
}
