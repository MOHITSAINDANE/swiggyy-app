const PALETTES = {
  biryani:  ['#FEF3C7', '#F59E0B', '🍛', '#78350F'],
  pizza:    ['#FEE2E2', '#EF4444', '🍕', '#7F1D1D'],
  burger:   ['#FFEDD5', '#F97316', '🍔', '#7C2D12'],
  noodles:  ['#FFE4E6', '#E11D48', '🍜', '#881337'],
  dosa:     ['#FEF9C3', '#EAB308', '🥞', '#713F12'],
  salad:    ['#DCFCE7', '#16A34A', '🥗', '#14532D'],
  dessert:  ['#FCE7F3', '#EC4899', '🍰', '#831843'],
  roll:     ['#EDE9FE', '#8B5CF6', '🌯', '#4C1D95'],
  thali:    ['#FFEDD5', '#EA580C', '🍽️', '#7C2D12'],
  paratha:  ['#FEF3C7', '#D97706', '🫓', '#78350F'],
  icecream: ['#CFFAFE', '#06B6D4', '🍨', '#164E63'],
  fries:    ['#FEF3C7', '#F59E0B', '🍟', '#92400E'],
  shake:    ['#EDE9FE', '#A855F7', '🥤', '#581C87'],
  coffee:   ['#EFEBE9', '#795548', '☕', '#3E2723'],
  bread:    ['#FEF3C7', '#CA8A04', '🥖', '#713F12'],
  raita:    ['#ECFDF5', '#10B981', '🥣', '#064E3B'],
  veggies:   ['#DCFCE7', '#15803D', '🥦', '#14532D'],
  tomato:    ['#FEE2E2', '#DC2626', '🍅', '#7F1D1D'],
  avocado:   ['#ECFCCB', '#65A30D', '🥑', '#365314'],
  spinach:   ['#DCFCE7', '#16A34A', '🥬', '#14532D'],
  milk:      ['#EFF6FF', '#3B82F6', '🥛', '#1E3A8A'],
  butter:    ['#FEF9C3', '#EAB308', '🧈', '#713F12'],
  yogurt:    ['#F0F9FF', '#0284C7', '🫙', '#0C4A6E'],
  rice:      ['#F8FAFC', '#64748B', '🍚', '#1E293B'],
  oil:       ['#ECFCCB', '#4D7C0F', '🫒', '#365314'],
  honey:     ['#FEF3C7', '#D97706', '🍯', '#78350F'],
  snacks:    ['#FEF3C7', '#EA580C', '🍿', '#7C2D12'],
  essentials:['#F1F5F9', '#475569', '🧺', '#0F172A'],
};

export function FoodVisual({ type = 'biryani', size = 'md', className = '', round = false, children }) {
  const [c1, c2, emoji] = PALETTES[type] || PALETTES.biryani;
  const dims = size === 'xs' ? 44 : size === 'sm' ? 62 : size === 'lg' ? 148 : 108;
  return (
    <div
      className={`fv fv-${size} ${round ? 'fv-round' : ''} ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${c1} 0%, ${c2}38 72%, ${c2}62 100%)`,
        '--fv-accent': c2,
      }}
    >
      <div className="fv-halo" style={{ background: `${c2}26` }} />
      <span className="fv-emoji" style={{ fontSize: Math.round(dims * 0.44) }} aria-hidden="true">
        {emoji}
      </span>
      {children}
    </div>
  );
}

export function BrandMark({ size = 48, light = false }) {
  return (
    <div
      className={`bd-mark ${light ? 'light' : ''}`}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.3) }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" width={size * 0.62} height={size * 0.62} fill="none">
        <path
          d="M20 4C12.82 4 7 9.82 7 17c0 8.5 11.2 18.2 12.1 19 .52.45 1.28.45 1.8 0C21.8 35.2 33 25.5 33 17 33 9.82 27.18 4 20 4Z"
          fill="currentColor"
        />
        <path
          d="M23.8 14.3c-.4-1.3-1.8-2.2-3.6-2.2-2.2 0-3.7 1.1-3.7 2.8 0 1.4 1 2.2 3.1 2.6l1.3.2c1.1.2 1.6.6 1.6 1.2 0 .7-.8 1.2-2.1 1.2-1.4 0-2.3-.5-2.6-1.4l-2.3.7c.5 1.8 2.2 2.9 4.9 2.9 2.7 0 4.6-1.3 4.6-3.4 0-1.7-1.1-2.7-3.4-3.1l-1.3-.2c-1-.2-1.4-.5-1.4-1 0-.6.6-1 1.6-1 1 0 1.7.4 1.9 1l2.4-.7Z"
          fill={light ? '#FC8019' : '#FFFFFF'}
        />
      </svg>
    </div>
  );
}

export function AuthFoodStrip() {
  return (
    <div className="auth-strip" aria-hidden="true">
      <div className="as-card as-left"><span>🥦</span><span>🥕</span><span>🍅</span></div>
      <div className="as-card as-mid"><span>🍣</span><span>🥑</span><span>🍱</span></div>
      <div className="as-card as-right"><span>📦</span><span className="as-seal">S</span></div>
    </div>
  );
}

export function VegIcon({ veg = true, triangle = false }) {
  if (!veg && triangle) {
    return (
      <span className="vi vi-tri" role="img" aria-label="Non-veg">
        <i />
      </span>
    );
  }
  return <span className={`vi ${veg ? 'vi-veg' : 'vi-nv'}`} role="img" aria-label={veg ? 'Veg' : 'Non-veg'} />;
}
