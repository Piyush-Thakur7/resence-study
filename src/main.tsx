import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import './library.css';
import { ChunkErrorBoundary, tryControlledChunkReload } from './components/ChunkErrorBoundary';
import { ToastProvider } from './components/ToastProvider';
import { installGlobalErrorTracking } from './lib/errorTracker';

// Install deduped global runtime & unhandled rejection error tracking
installGlobalErrorTracking();

// Handle Vite preload errors when a deployment rotates hashed asset filenames
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  tryControlledChunkReload();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    let userRequestedUpdate = false;
    let reloadingForSw = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!userRequestedUpdate || reloadingForSw) return;
      reloadingForSw = true;
      window.location.reload();
    });

    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        const notifyUpdate = (worker: ServiceWorker | null) => {
          if (!worker) return;
          window.dispatchEvent(
            new CustomEvent('resence-sw-update', {
              detail: {
                apply: () => {
                  userRequestedUpdate = true;
                  worker.postMessage({ type: 'SKIP_WAITING' });
                },
              },
            })
          );
        };

        if (reg.waiting && navigator.serviceWorker.controller) {
          notifyUpdate(reg.waiting);
        }

        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              notifyUpdate(installing);
            }
          });
        });

        void reg.update();
      })
      .catch(() => {
        // Ignore registration error in restricted environments
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <ChunkErrorBoundary>
        <App />
      </ChunkErrorBoundary>
    </ToastProvider>
  </StrictMode>
);
