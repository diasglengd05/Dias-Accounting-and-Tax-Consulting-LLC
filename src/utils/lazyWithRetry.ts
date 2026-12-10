import React from "react";

const DYNAMIC_IMPORT_ERROR_RE =
  /failed to fetch dynamically imported module|dynamically imported module|importing a module script failed|loading chunk|chunkloaderror/i;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  return DYNAMIC_IMPORT_ERROR_RE.test(message);
}

/**
 * Retries transient ES module / Vite chunk fetch failures (e.g. during dev-server
 * restarts, Vite dependency re-optimization, or brief mobile network drops).
 */
export async function retryDynamicImport<T>(
  importer: () => Promise<T>,
  retries = 2,
  delayMs = 350
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await importer();
    } catch (error) {
      lastError = error;
      if (!isDynamicImportError(error) || attempt === retries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
    }
  }
  throw lastError;
}

/**
 * Resilient drop-in replacement for React.lazy that automatically retries transient
 * dynamic import failures before propagating to an ErrorBoundary.
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(() => retryDynamicImport(importer));
}
