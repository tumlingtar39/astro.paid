// Centralized lazy loaders, opened-feature history, & instant prefetch registry

const prefetchedKeys = new Set<string>();
const tabPreloaders: Record<string, () => Promise<unknown>> = {};
const modalPreloaders: Record<string, () => Promise<unknown>> = {};

const OPENED_TABS_KEY = 'jyotish_opened_tabs_v1';
const OPENED_MODALS_KEY = 'jyotish_opened_modals_v1';
const OPENED_PUJA_MENUS_KEY = 'jyotish_opened_puja_menus_v1';
const MAX_STORED_ITEMS = 20;

function readHistoryList(storageKey: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function appendHistoryItem(storageKey: string, id: string): void {
  if (typeof window === 'undefined' || !id) return;
  try {
    const prev = readHistoryList(storageKey).filter((item) => item !== id);
    const next = [id, ...prev].slice(0, MAX_STORED_ITEMS);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function getOpenedTabsHistory(): string[] {
  return readHistoryList(OPENED_TABS_KEY);
}

export function recordOpenedTab(tabId: string): void {
  if (!tabId || tabId === 'home' || tabId === 'dashboard') return;
  appendHistoryItem(OPENED_TABS_KEY, tabId);
}

export function getOpenedModalsHistory(): string[] {
  return readHistoryList(OPENED_MODALS_KEY);
}

export function recordOpenedModal(modalKey: string): void {
  if (!modalKey) return;
  appendHistoryItem(OPENED_MODALS_KEY, modalKey);
}

export function getOpenedPujaMenusHistory(): string[] {
  return readHistoryList(OPENED_PUJA_MENUS_KEY);
}

export function recordOpenedPujaMenu(subMenu: string): void {
  if (!subMenu) return;
  appendHistoryItem(OPENED_PUJA_MENUS_KEY, subMenu);
}

export function registerTabPreloader(tabId: string, preload: () => Promise<unknown>): void {
  if (!tabId) return;
  tabPreloaders[tabId] = preload;
}

export function registerModalPreloader(modalKey: string, preload: () => Promise<unknown>): void {
  if (!modalKey) return;
  modalPreloaders[modalKey] = preload;
}

export const TAB_LOADERS: Record<string, () => Promise<unknown>> = {
  kundali: () => import('../components/BasicKundaliSection'),
  dasha: () => import('../components/DashaSection'),
  china17: () => import('../components/KundaliSection'),
  phalit: () => import('../components/YearlyPhalitSection'),
  milan: () => import('../components/kundali/KundaliMilanSection'),
  numerology: () => import('../components/NumerologySection'),
  vastu: () => import('../components/VastuSection'),
  rashifal: () => import('../components/DailyRashifalSection'),
  mahur: () => import('../components/MahurLagnaSection'),
  gotrawali: () => import('../components/GotrawaliSection'),
  mantra: () => import('../components/MantraSection'),
  puja: () => import('../components/PujaSection'),
  assistant: () => import('../components/ChatAssistant'),
};

export const MODAL_LOADERS: Record<string, () => Promise<unknown>> = {
  sankalpa: () => import('../components/common/SankalpaGenerator'),
  gotra: () => import('../components/GotrawaliSection'),
  mantra: () => import('../components/MantraSection'),
  visitingCard: () => import('../components/VisitingCard'),
  settings: () => import('../components/common/AccessibilitySettingsModal'),
  subscription: () => import('../components/subscription/SubscriptionModal'),
  auth: () => import('../components/common/AuthModal'),
  admin: () => import('../components/license/AdminLicenseManager'),
};

/**
 * Prefetch a single tab chunk & resolve its lazy wrapper (idempotent, runs once per key).
 * Hooked on pointerDown / mouseEnter / focus so tabs open in one tap with zero delay.
 */
export function prefetchTab(tabId: string): Promise<unknown> | void {
  if (!tabId || tabId === 'home' || tabId === 'dashboard') return;
  if (prefetchedKeys.has(`tab:${tabId}`)) return;
  const loader = tabPreloaders[tabId] || TAB_LOADERS[tabId];
  if (!loader) return;
  prefetchedKeys.add(`tab:${tabId}`);
  return loader().catch(() => {
    prefetchedKeys.delete(`tab:${tabId}`);
  });
}

/**
 * Prefetch a modal chunk & resolve its lazy wrapper immediately on hover/touch.
 */
export function prefetchModal(modalKey: string): Promise<unknown> | void {
  if (!modalKey) return;
  if (prefetchedKeys.has(`modal:${modalKey}`)) return;
  const loader = modalPreloaders[modalKey] || MODAL_LOADERS[modalKey];
  if (!loader) return;
  prefetchedKeys.add(`modal:${modalKey}`);
  return loader().catch(() => {
    prefetchedKeys.delete(`modal:${modalKey}`);
  });
}

/**
 * Warm up previously opened features (tabs, modals, and Puja texts) right after initial paint
 * so re-opening any previously used feature takes 0ms with zero loading spinner.
 */
export function scheduleIdlePrefetch(): () => void {
  if (typeof window === 'undefined') return () => {};
  const conn = (navigator as any).connection;
  const lowBandwidth = Boolean(
    conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g'
  );

  let cancelled = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let idleId: number | null = null;

  const runStaggeredWarmup = async () => {
    if (cancelled) return;

    const previouslyOpenedTabs = getOpenedTabsHistory();
    const previouslyOpenedModals = getOpenedModalsHistory();
    const previouslyOpenedPujaMenus = getOpenedPujaMenusHistory();

    // Always prioritize features the user has already opened before
    const tabsToWarm = [...previouslyOpenedTabs];
    if (!lowBandwidth && !tabsToWarm.includes('kundali')) {
      tabsToWarm.push('kundali');
    }

    for (const tabId of tabsToWarm) {
      if (cancelled) return;
      await Promise.resolve(prefetchTab(tabId));
      await new Promise((r) => setTimeout(r, 40));
    }

    for (const modalKey of previouslyOpenedModals) {
      if (cancelled) return;
      await Promise.resolve(prefetchModal(modalKey));
      await new Promise((r) => setTimeout(r, 40));
    }

    if (previouslyOpenedPujaMenus.length > 0) {
      try {
        const { loadPujaChapters } = await import('./pujaEngine');
        for (const subMenu of previouslyOpenedPujaMenus) {
          if (cancelled) return;
          await loadPujaChapters(subMenu as any).catch(() => {});
          await new Promise((r) => setTimeout(r, 60));
        }
      } catch {
        // ignore puja warmup errors
      }
    }
  };

  const scheduleRun = () => {
    if (cancelled) return;
    const win = window as any;
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(() => {
        void runStaggeredWarmup();
      }, { timeout: 600 });
    } else {
      timerId = setTimeout(() => {
        void runStaggeredWarmup();
      }, 250);
    }
  };

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    timerId = setTimeout(scheduleRun, 150);
  } else {
    const onReady = () => {
      timerId = setTimeout(scheduleRun, 150);
    };
    window.addEventListener('DOMContentLoaded', onReady, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('DOMContentLoaded', onReady);
      if (timerId !== null) clearTimeout(timerId);
      if (idleId !== null && typeof (window as any).cancelIdleCallback === 'function') {
        (window as any).cancelIdleCallback(idleId);
      }
    };
  }

  return () => {
    cancelled = true;
    if (timerId !== null) clearTimeout(timerId);
    if (idleId !== null && typeof (window as any).cancelIdleCallback === 'function') {
      (window as any).cancelIdleCallback(idleId);
    }
  };
}

