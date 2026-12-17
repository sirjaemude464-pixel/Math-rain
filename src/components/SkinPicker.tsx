import { useState } from 'react';
import { useSettings } from '../context/SettingsContext.tsx';
import { useSkinList } from '../context/SkinContext.tsx';
import { useSkins } from '../hooks/useSkins.ts';

export function SkinPicker() {
  const [category, setCategory] = useState('');
  const all = useSkinList();
  const filtered = useSkins(category, category !== '');
  const { state } = category ? filtered : all;
  const categories =
    all.state.status === 'ready'
      ? ['', ...new Set(all.state.skins.map((s) => s.category).filter(Boolean))]
      : [''];
  const retry = () => {
    if (all.state.status === 'error') all.retry();
    if (category) filtered.retry();
  };
  const { skinId, update } = useSettings();

  return (
    <section>
      <h2>Skins</h2>
      <select
        aria-label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {categories.map((c) => (
          <option key={c} value={c}>
            {c || 'all'}
          </option>
        ))}
      </select>
      {state.status === 'loading' && <p role="status">Loading skins…</p>}
      {state.status === 'empty' && <p>No skins found.</p>}
      {state.status === 'error' && (
        <div role="alert">
          <p>Could not load skins.</p>
          <button onClick={retry}>Retry</button>
        </div>
      )}
      {state.status === 'ready' && (
        <ul>
          {state.skins.map((s) => (
            <li key={s.id}>
              <button
                aria-pressed={s.id === skinId}
                onClick={() => update({ skinId: s.id })}
              >
                {s.mine} {s.flag} {s.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
