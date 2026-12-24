import { useApp } from '../store';

export function ItemStepper({ rid, rname, vertical = 'food', item, compact = false }) {
  const { cart, add, dec } = useApp();
  const q = cart.items[item.id]?.q || 0;

  if (q > 0) {
    return (
      <div className={`stepper ${compact ? 'compact' : ''}`}>
        <button onClick={() => dec(item.id)} aria-label={`Remove one ${item.name}`}>−</button>
        <b>{q}</b>
        <button onClick={() => add(rid, item, { rname, vertical })} aria-label={`Add one more ${item.name}`}>+</button>
      </div>
    );
  }

  return (
    <button
      className={compact ? 'quick-plus' : 'add-btn'}
      onClick={() => add(rid, item, { rname, vertical })}
      aria-label={`Add ${item.name}`}
    >
      {compact ? '+' : 'ADD'}
    </button>
  );
}
