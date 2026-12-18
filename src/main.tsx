import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { ChunkErrorBoundary, tryControlledChunkReload } from './components/ChunkErrorBoundary';

// Handle Vite preload errors when a deployment rotates hashed asset filenames
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  tryControlledChunkReload();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        void reg.update();
      })
      .catch(() => {
        // Ignore registration error in restricted environments
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ChunkErrorBoundary>
      <App />
    </ChunkErrorBoundary>
  </StrictMode>
);
