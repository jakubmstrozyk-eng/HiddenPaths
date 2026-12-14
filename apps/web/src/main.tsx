import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
// Fonts are served with the game, not from a CDN (Jacob, 2026-12-09, proposal 4.5): faster first screen, works offline.
import '@fontsource/metamorphous/400.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/alegreya/400.css';
import '@fontsource/alegreya/600.css';
import '@fontsource/alegreya/400-italic.css';
import '@fontsource-variable/literata/opsz.css';
import '@fontsource-variable/literata/opsz-italic.css';
import './styles.css';
import { initStorage } from './storage';

// Heroes and saves are loaded from every store the browser keeps before the first screen is drawn.
void initStorage().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
