const STORAGE_PREFIX = 'aetheros_v1_';

export function loadPersistedState<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw, (prop, val) => {
      if (prop === '__proto__' || prop === 'constructor' || prop === 'prototype') {
        return undefined;
      }
      return val;
    }) as T;
  } catch {
    return fallback;
  }
}

export function savePersistedState<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function resetAllPersistedOSState(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}
