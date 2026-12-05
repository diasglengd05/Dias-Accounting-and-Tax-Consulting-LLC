import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import { preloadInitialRouteChunk } from './routes/lazyRoutePages.ts';
import './index.css';

async function mountApp() {
  const rootEl = document.getElementById('root')!;
  const isSsr = rootEl.getAttribute('data-ssr') === 'true' && rootEl.hasChildNodes();

  // On direct landing to a pre-rendered secondary route (e.g. /pricing), preload ONLY
  // that route's chunk before hydrating so SSR HTML never flashes a Suspense fallback.
  // On `/` (Homepage), this resolves immediately with zero extra network requests.
  if (isSsr) {
    try {
      await preloadInitialRouteChunk(window.location.pathname);
    } catch {
      // Fall back to standard Suspense boundary if preload fails
    }
  }

  const appTree = (
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );

  if (isSsr) {
    hydrateRoot(rootEl, appTree);
  } else {
    createRoot(rootEl).render(appTree);
  }
}

mountApp();
