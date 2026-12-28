import React, { ComponentType, createElement, lazy } from 'react';

const failedLazyResets = new Set<() => void>();

export type PreloadableComponent<P extends Record<string, any>> = ComponentType<P> & {
  preload: () => Promise<ComponentType<P>>;
};

export function isDynamicImportError(error: unknown): boolean {
  const msg = String((error as any)?.message || error || '').toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('loading chunk') ||
    msg.includes('loading css chunk') ||
    msg.includes('unable to preload css') ||
    msg.includes('networkerror')
  );
}

export function resetFailedLazyImports(): void {
  failedLazyResets.forEach((resetFn) => {
    try {
      resetFn();
    } catch {
      // ignore reset errors
    }
  });
  failedLazyResets.clear();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function lazyWithRetry<P extends Record<string, any>>(
  importer: () => Promise<{ default: ComponentType<P> }>,
  retries = 3,
  baseDelayMs = 250
): PreloadableComponent<P> {
  let resolvedComponent: ComponentType<P> | null = null;
  let inflightLoad: Promise<{ default: ComponentType<P> }> | null = null;

  const loadWithRetry = (): Promise<{ default: ComponentType<P> }> => {
    if (resolvedComponent) {
      return Promise.resolve({ default: resolvedComponent });
    }
    if (inflightLoad) {
      return inflightLoad;
    }

    inflightLoad = (async () => {
      let lastError: unknown;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const mod = await importer();
          resolvedComponent = mod.default;
          return mod;
        } catch (err) {
          lastError = err;
          const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
          if (!isOffline && attempt < retries && isDynamicImportError(err)) {
            await sleep(baseDelayMs * (attempt + 1));
            continue;
          }
          break;
        }
      }
      inflightLoad = null;
      failedLazyResets.add(resetLazyInstance);
      throw lastError;
    })();

    return inflightLoad;
  };

  const makeLazy = () => lazy(loadWithRetry);

  let CurrentLazy = makeLazy();

  const resetLazyInstance = () => {
    inflightLoad = null;
    if (!resolvedComponent) {
      CurrentLazy = makeLazy();
    }
  };

  const RetryableLazyWrapper: PreloadableComponent<P> = (props) => {
    // Once loaded or preloaded, render synchronously with zero Suspense fallback
    if (resolvedComponent) {
      return createElement(resolvedComponent, props);
    }
    return createElement(CurrentLazy, props);
  };

  RetryableLazyWrapper.preload = async () => {
    const mod = await loadWithRetry();
    return mod.default;
  };

  return RetryableLazyWrapper;
}

