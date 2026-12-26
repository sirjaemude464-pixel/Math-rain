import { NavLink, Route, Routes } from 'react-router';
import { SkinPicker } from './components/SkinPicker.tsx';
import { ThemeToggle } from './components/ThemeToggle.tsx';
import { GamePage } from './pages/GamePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { SkinPage } from './pages/SkinPage.tsx';

export function App() {
  return (
    <>
      <h1>Minesweeper</h1>
      <nav>
        <NavLink to="/" end>
          Game
        </NavLink>{' '}
        <NavLink to="/skins">Skins</NavLink>
      </nav>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<GamePage />} />
        <Route path="/skins" element={<SkinPicker />} />
        <Route path="/skins/:id" element={<SkinPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
