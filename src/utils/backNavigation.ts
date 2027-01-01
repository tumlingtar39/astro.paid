import { useEffect, useRef } from 'react';

type BackHandler = () => boolean | void;

interface BackEntry {
  id: string;
  priority: number;
  order: number;
  onBack: BackHandler;
}

const SENTINEL_KEY = '__vjBackSentinel';

let nextOrder = 1;
let entries: BackEntry[] = [];
let sentinelPushed = false;
let ignoringSentinelPop = false;
let ignoringResetTimer: ReturnType<typeof setTimeout> | null = null;
let cleanupTimer: ReturnType<typeof setTimeout> | null = null;
let listenerAttached = false;

function isHistorySentinelActive(): boolean {
  if (typeof window === 'undefined' || !window.history) return false;
  try {
    return Boolean(window.history.state && window.history.state[SENTINEL_KEY] === true);
  } catch {
    return false;
  }
}

function getCurrentUrl(): string {
  try {
    return `${window.location.pathname}${window.location.search}${window.location.hash}`;
  } catch {
    return '';
  }
}

function pushSentinel(): void {
  if (typeof window === 'undefined' || !window.history?.pushState) return;
  if (sentinelPushed && isHistorySentinelActive()) return;
  try {
    const baseState =
      window.history.state && typeof window.history.state === 'object'
        ? { ...window.history.state }
        : {};
    baseState[SENTINEL_KEY] = true;
    const url = getCurrentUrl();
    window.history.pushState(baseState, '', url || undefined);
    sentinelPushed = true;
  } catch {
    // Restricted browser / sandboxed iframe fallback
  }
}

function clearStaleSentinelOnBoot(): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  if (entries.length > 0) return;
  if (!isHistorySentinelActive()) return;
  try {
    const nextState =
      window.history.state && typeof window.history.state === 'object'
        ? { ...window.history.state }
        : {};
    delete nextState[SENTINEL_KEY];
    const url = getCurrentUrl();
    window.history.replaceState(nextState, '', url || undefined);
    sentinelPushed = false;
  } catch {
    // ignore
  }
}

function cancelPendingCleanup(): void {
  if (cleanupTimer !== null) {
    clearTimeout(cleanupTimer);
    cleanupTimer = null;
  }
}

function scheduleCleanupIfEmpty(): void {
  cancelPendingCleanup();
  if (entries.length > 0 || !sentinelPushed) return;
  cleanupTimer = setTimeout(() => {
    cleanupTimer = null;
    if (entries.length > 0 || !sentinelPushed) return;
    if (!isHistorySentinelActive()) {
      sentinelPushed = false;
      return;
    }
    try {
      ignoringSentinelPop = true;
      sentinelPushed = false;
      if (ignoringResetTimer !== null) clearTimeout(ignoringResetTimer);
      ignoringResetTimer = setTimeout(() => {
        ignoringSentinelPop = false;
        ignoringResetTimer = null;
      }, 400);
      window.history.back();
    } catch {
      ignoringSentinelPop = false;
      sentinelPushed = false;
    }
  }, 40);
}

function pickTopEntry(): BackEntry | null {
  if (entries.length === 0) return null;
  let best = entries[0];
  for (let i = 1; i < entries.length; i++) {
    const cur = entries[i];
    if (cur.priority > best.priority || (cur.priority === best.priority && cur.order > best.order)) {
      best = cur;
    }
  }
  return best;
}

function handlePopState(): void {
  cancelPendingCleanup();

  if (ignoringSentinelPop) {
    ignoringSentinelPop = false;
    if (ignoringResetTimer !== null) {
      clearTimeout(ignoringResetTimer);
      ignoringResetTimer = null;
    }
    return;
  }

  // If a sentinel wasn't pushed by us, do not hijack native browser history.
  if (!sentinelPushed && entries.length === 0) {
    return;
  }

  sentinelPushed = false;

  const top = pickTopEntry();
  if (!top) {
    return;
  }

  // Pop immediately so rapid double-taps cannot invoke the same handler twice
  entries = entries.filter((item) => item.id !== top.id);

  let keepSentinel = false;
  try {
    keepSentinel = Boolean(top.onBack());
  } catch {
    keepSentinel = false;
  }

  if (entries.length > 0 || keepSentinel) {
    pushSentinel();
  }
}

function ensureListener(): void {
  if (listenerAttached || typeof window === 'undefined') return;
  listenerAttached = true;
  clearStaleSentinelOnBoot();
  window.addEventListener('popstate', handlePopState);
}

export function registerBackHandler(id: string, priority: number, onBack: BackHandler): () => void {
  if (typeof window === 'undefined') return () => {};
  ensureListener();
  cancelPendingCleanup();

  // Replace existing registration with the same id if present
  entries = entries.filter((item) => item.id !== id);
  entries.push({
    id,
    priority,
    order: nextOrder++,
    onBack,
  });

  if (entries.length > 0) {
    pushSentinel();
  }

  return () => {
    entries = entries.filter((item) => item.id !== id);
    if (entries.length === 0) {
      scheduleCleanupIfEmpty();
    }
  };
}

/**
 * Registers a mobile/browser Back button handler in a priority-ordered LIFO stack.
 * Higher priority closes first (e.g., modal 60 > mobile menu 50 > TOC drawer 40 > tools 30 > reader 20 > tab 10).
 * When `onBack` returns `true`, the history sentinel stays armed immediately for the next step.
 */
export function useBackButtonHandler(
  enabled: boolean,
  onBack: BackHandler,
  priority: number,
  entryKey?: string
): void {
  const callbackRef = useRef<BackHandler>(onBack);
  callbackRef.current = onBack;

  const idRef = useRef<string>('');
  if (!idRef.current) {
    idRef.current = `bh_${Math.random().toString(36).slice(2, 10)}`;
  }

  useEffect(() => {
    if (!enabled) return;
    const handlerId = entryKey ? `${idRef.current}:${entryKey}` : idRef.current;
    return registerBackHandler(handlerId, priority, () => callbackRef.current());
  }, [enabled, priority, entryKey]);
}

/**
 * Helper for testing/diagnostics to inspect active stack size.
 */
export function getActiveBackHandlerCount(): number {
  return entries.length;
}
