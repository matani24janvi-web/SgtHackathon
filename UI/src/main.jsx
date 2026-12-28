import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './pwa.js';
import './index.css';

// Cheat: Registers the PWA service worker when the browser supports it.
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (import.meta.env.DEV) {
    // Development modules and live API data must never be cached by the app worker.
    navigator.serviceWorker.getRegistrations().then(registrations =>
      Promise.all(registrations.filter(r => r.active?.scriptURL.endsWith('/sw.js')).map(r => r.unregister()))
    ).catch(() => {});
    if ('caches' in window) caches.keys().then(keys =>
      Promise.all(keys.filter(key => key.startsWith('easycare-pwa-')).map(key => caches.delete(key)))
    ).catch(() => {});
    return;
  }
  const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // The app remains usable online if service worker registration fails.
      });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

registerServiceWorker();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
