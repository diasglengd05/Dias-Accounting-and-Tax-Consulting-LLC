import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import { preloadInitialRouteChunk } from './routes/lazyRoutePages.ts';
import './index.css';

async function mountApp() {
  try {
    await preloadInitialRouteChunk(window.location.pathname);
  } catch {
    // Fall back to standard Suspense boundary if preload fails
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
}

mountApp();
