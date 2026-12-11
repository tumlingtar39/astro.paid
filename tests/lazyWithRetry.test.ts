import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { isDynamicImportError, lazyWithRetry } from '../utils/lazyWithRetry';
import { getCachedPujaChapters, loadAgnisthapanaChapters } from '../utils/pujaEngine';

describe('lazyWithRetry helpers', () => {
  it('recognizes dynamic import and chunk fetch failures', () => {
    expect(
      isDynamicImportError(
        new TypeError(
          'Failed to fetch dynamically imported module: https://example.com/src/components/PujaSection.tsx'
        )
      )
    ).toBe(true);
    expect(isDynamicImportError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isDynamicImportError(new Error('Loading chunk 42 failed.'))).toBe(true);
    expect(isDynamicImportError(new Error('Invalid birth date input'))).toBe(false);
  });

  it('renders resolved component synchronously after preload without triggering importer again', async () => {
    const DummyComponent: React.FC<{ label: string }> = ({ label }) =>
      React.createElement('span', null, label);
    const importer = vi.fn(async () => ({ default: DummyComponent }));

    const LazyComp = lazyWithRetry(importer);

    // Preload once
    const loaded = await LazyComp.preload();
    expect(loaded).toBe(DummyComponent);
    expect(importer).toHaveBeenCalledTimes(1);

    // Subsequent preloads & renders use the synchronous cache and never re-import
    await LazyComp.preload();
    expect(importer).toHaveBeenCalledTimes(1);

    const rendered = (LazyComp as any)({ label: 'ok' });
    expect(rendered.type).toBe(DummyComponent);
  });

  it('exposes synchronous Puja chapter cache after initial load', async () => {
    const chapters = await loadAgnisthapanaChapters();
    expect(chapters.length).toBeGreaterThan(0);
    expect(getCachedPujaChapters('agnisthapana')).toBe(chapters);
  });
});

