import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker for permanent offline startup after first install
registerSW({
  immediate: true,
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('pwa:offline-ready'));
  },
  onRegisterError() {
    // Ignore registration errors when launched completely offline
  },
});

// Request persistent local storage so the browser keeps all data permanently on the laptop
if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
  void navigator.storage.persist().catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
