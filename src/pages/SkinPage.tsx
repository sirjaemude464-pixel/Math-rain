import { Link, useLocation, useParams } from 'react-router';
import { useSettings } from '../context/SettingsContext.tsx';
import { useSkinList } from '../context/SkinContext.tsx';

export function SkinPage() {
  const { id } = useParams();
  const { state, retry } = useSkinList();
  const { skinId, update } = useSettings();
  const search: string = useLocation().state?.search ?? '';
  const list = { pathname: '/skins', search };

  if (state.status === 'loading') return <p role="status">Loading skin…</p>;
  if (state.status === 'error')
    return (
      <div role="alert">
        <p>Could not load the skin.</p>
        <button onClick={retry}>Retry</button> <Link to={list}>All skins</Link>
      </div>
    );
  const skin =
    state.status === 'ready' ? state.skins.find((s) => s.id === id) : undefined;
  if (!skin)
    return (
      <>
        <p>This skin no longer exists.</p>
        <Link to={list}>All skins</Link>
      </>
    );
  return (
    <section>
      <h2>{skin.name}</h2>
      <p>Category: {skin.category}</p>
      <p>
        Mine: {skin.mine} Flag: {skin.flag}
      </p>
      <button
        aria-pressed={skin.id === skinId}
        onClick={() => update({ skinId: skin.id })}
      >
        Use this skin
      </button>{' '}
      <Link to={list}>All skins</Link>
    </section>
  );
}
