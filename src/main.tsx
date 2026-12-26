import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './style.css';
import { App } from './App.tsx';
import { GameProvider } from './context/GameContext.tsx';
import { SettingsProvider } from './context/SettingsContext.tsx';
import { SkinProvider } from './context/SkinContext.tsx';

const root = document.getElementById('app');
if (!root) throw new Error('Root element #app not found');

createRoot(root).render(
  <StrictMode>
    <SettingsProvider>
      <SkinProvider>
        <GameProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
          </BrowserRouter>
        </GameProvider>
      </SkinProvider>
    </SettingsProvider>
  </StrictMode>,
);
