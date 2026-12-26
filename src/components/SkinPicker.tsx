import { Link, useSearchParams } from 'react-router';
import { useSettings } from '../context/SettingsContext.tsx';
import { useSkinList } from '../context/SkinContext.tsx';
import { useSkins } from '../hooks/useSkins.ts';

export function SkinPicker() {
  const [params, setParams] = useSearchParams();
  const param = params.get('category') ?? '';
  const category = param === 'all' ? '' : param;
  const all = useSkinList();
  const filtered = useSkins(category, category !== '', all.remember);
  const { state } = category ? filtered : all;
  const known =
    all.state.status === 'ready' ? all.state.skins.map((s) => s.category) : [];
  const categories = [...new Set(['', ...known, category])];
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
        onChange={(e) =>
          setParams(e.target.value ? { category: e.target.value } : {}, {
            replace: true,
          })
        }
      >
        {categories.map((c) => (
          <option key={c} value={c}>
            {c || 'all'}
          </option>
        ))}
      </select>
      {category && all.state.status === 'error' && state.status !== 'error' && (
        <div role="alert">
          <p>Could not load the full catalog.</p>
          <button onClick={all.retry}>Retry</button>
        </div>
      )}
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
              </button>{' '}
              <Link
                to={`/skins/${encodeURIComponent(s.id)}`}
                state={{ search: params.toString() }}
              >
                Open {s.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
