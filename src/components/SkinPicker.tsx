import { useState } from 'react';
import { useSettings } from '../context/SettingsContext.tsx';
import { useSkins } from '../hooks/useSkins.ts';

const CATEGORIES = ['', 'nature', 'space'];

export function SkinPicker() {
  const [category, setCategory] = useState('');
  const { state, retry } = useSkins(category);
  const { skinId, update } = useSettings();

  return (
    <section>
      <h2>Skins</h2>
      <select
        aria-label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {CATEGORIES.map((c) => (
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
