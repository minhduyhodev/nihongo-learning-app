import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { registerServiceWorker } from './services/pwa';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (typeof window !== 'undefined' && import.meta.env.MODE !== 'test') {
  if (document.readyState === 'complete') {
    void registerServiceWorker();
  } else {
    window.addEventListener(
      'load',
      () => {
        void registerServiceWorker();
      },
      { once: true },
    );
  }
}
