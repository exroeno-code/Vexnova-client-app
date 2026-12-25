import type { PersistedClientState } from '../domain/models';
import { normalizeDisplayName } from './profile';

export const PREVIEW_STORAGE_KEY = 'vexnova_client_preview_v2';
export const PREVIEW_SCHEMA_VERSION = 2;

const SAFE_RASTER_DATA_URL = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export function isSafeAvatarUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  if (SAFE_RASTER_DATA_URL.test(value)) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function safeArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

/**
 * Loads and defensively validates persisted localStorage state while preserving
 * strict `public.profiles` field boundaries (`display_name` <= 80 chars, no
 * control characters, safe raster-only avatar preview URLs, and at least one
 * current active session).
 */
export function loadPersistedState(
  fallback: PersistedClientState
): PersistedClientState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as unknown;
    if (!isPlainObject(parsed) || parsed.version !== PREVIEW_SCHEMA_VERSION) {
      return fallback;
    }

    const rawProfile = isPlainObject(parsed.profile) ? parsed.profile : null;
    const safeProfile = rawProfile
      ? {
          userId:
            typeof rawProfile.userId === 'string' && rawProfile.userId.trim()
              ? rawProfile.userId
              : fallback.profile.userId,
          displayName: normalizeDisplayName(
            typeof rawProfile.displayName === 'string'
              ? rawProfile.displayName
              : fallback.profile.displayName
          ),
          email:
            typeof rawProfile.email === 'string' && rawProfile.email.trim()
              ? rawProfile.email.trim().slice(0, 254)
              : fallback.profile.email,
          avatarUrl:
            rawProfile.avatarUrl === null
              ? null
              : isSafeAvatarUrl(rawProfile.avatarUrl)
                ? rawProfile.avatarUrl
                : fallback.profile.avatarUrl,
        }
      : fallback.profile;

    const rawSessions = safeArray(parsed.sessions, fallback.sessions);
    const hasCurrentSession = rawSessions.some(
      (s) => isPlainObject(s) && s.isCurrent === true
    );
    const safeSessions =
      rawSessions.length > 0 && hasCurrentSession ? rawSessions : fallback.sessions;

    return {
      version: PREVIEW_SCHEMA_VERSION,
      isAuthenticated:
        typeof parsed.isAuthenticated === 'boolean'
          ? parsed.isAuthenticated
          : fallback.isAuthenticated,
      profile: safeProfile,
      organization: isPlainObject(parsed.organization)
        ? { ...fallback.organization, ...parsed.organization }
        : fallback.organization,
      preferences: isPlainObject(parsed.preferences)
        ? { ...fallback.preferences, ...parsed.preferences }
        : fallback.preferences,
      commPrefs: isPlainObject(parsed.commPrefs)
        ? { ...fallback.commPrefs, ...parsed.commPrefs }
        : fallback.commPrefs,
      projects: safeArray(parsed.projects, fallback.projects),
      requests: safeArray(parsed.requests, fallback.requests),
      drafts: safeArray(parsed.drafts, fallback.drafts),
      tickets: safeArray(parsed.tickets, fallback.tickets),
      team: safeArray(parsed.team, fallback.team),
      quotes: safeArray(parsed.quotes, fallback.quotes),
      invoices: safeArray(parsed.invoices, fallback.invoices),
      payments: safeArray(parsed.payments, fallback.payments),
      subscriptions: safeArray(parsed.subscriptions, fallback.subscriptions),
      meetings: safeArray(parsed.meetings, fallback.meetings),
      notifications: safeArray(parsed.notifications, fallback.notifications),
      activityLog: safeArray(parsed.activityLog, fallback.activityLog),
      sessions: safeSessions,
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: PersistedClientState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(
      PREVIEW_STORAGE_KEY,
      JSON.stringify({
        ...state,
        profile: {
          ...state.profile,
          displayName: normalizeDisplayName(state.profile.displayName),
        },
        version: PREVIEW_SCHEMA_VERSION,
      })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore storage access restrictions.
  }
}
