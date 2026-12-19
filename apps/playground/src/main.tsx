import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@tessera-ui/themes/all.css';
import '@tessera-ui/components/styles.css';
import '@tessera-ui/motion/springs.css';
import './playground.css';
import { App } from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
