import type { PersistedClientState } from '../domain/models';

export const PREVIEW_STORAGE_KEY = 'vexnova_client_preview_v2';
export const PREVIEW_SCHEMA_VERSION = 2;

export function loadPersistedState(
  fallback: PersistedClientState
): PersistedClientState {
  try {
    const raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedClientState>;
    if (!parsed || parsed.version !== PREVIEW_SCHEMA_VERSION) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      version: PREVIEW_SCHEMA_VERSION,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: PersistedClientState): void {
  try {
    window.localStorage.setItem(
      PREVIEW_STORAGE_KEY,
      JSON.stringify({ ...state, version: PREVIEW_SCHEMA_VERSION })
    );
  } catch {
    // Storage quota exceeded (e.g., large avatar image) — fail silently without crashing.
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore storage access restrictions.
  }
}
