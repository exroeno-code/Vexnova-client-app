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

const ALLOWED_CHANNELS = new Set(['Email', 'WhatsApp', 'In-App']);

function safeString(value: unknown, fallback: string, maxLen = 200): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen) || fallback;
}

function safeRecordArray<T extends { id: string }>(
  value: unknown,
  fallback: T[]
): T[] {
  if (!Array.isArray(value)) return fallback;
  const valid = value.filter(
    (item): item is T =>
      isPlainObject(item) && typeof item.id === 'string' && item.id.trim().length > 0
  );
  return valid.length === value.length ? valid : valid.length > 0 ? valid : fallback;
}

/**
 * Loads and defensively validates persisted localStorage state while preserving
 * strict `public.profiles` field boundaries (`display_name` <= 80 chars, no
 * control characters, safe raster-only avatar preview URLs, validated entity
 * arrays, bounded org strings, and at least one current active session).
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
              ? rawProfile.userId.trim().slice(0, 128)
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

    const rawOrg = isPlainObject(parsed.organization) ? parsed.organization : null;
    const safeOrganization = rawOrg
      ? {
          companyName: safeString(rawOrg.companyName, fallback.organization.companyName, 120),
          industry: safeString(rawOrg.industry, fallback.organization.industry, 100),
          billingEmail: safeString(rawOrg.billingEmail, fallback.organization.billingEmail, 254),
          phone: safeString(rawOrg.phone, fallback.organization.phone, 40),
          country: safeString(rawOrg.country, fallback.organization.country, 80),
          taxId: safeString(rawOrg.taxId, fallback.organization.taxId, 40),
        }
      : fallback.organization;

    const rawComm = isPlainObject(parsed.commPrefs) ? parsed.commPrefs : null;
    const safeCommPrefs = rawComm
      ? {
          preferredChannel:
            typeof rawComm.preferredChannel === 'string' &&
            ALLOWED_CHANNELS.has(rawComm.preferredChannel)
              ? (rawComm.preferredChannel as PersistedClientState['commPrefs']['preferredChannel'])
              : fallback.commPrefs.preferredChannel,
          quietHoursEnabled:
            typeof rawComm.quietHoursEnabled === 'boolean'
              ? rawComm.quietHoursEnabled
              : fallback.commPrefs.quietHoursEnabled,
          quietHoursWindow: safeString(
            rawComm.quietHoursWindow,
            fallback.commPrefs.quietHoursWindow,
            40
          ),
          marketingUpdates:
            typeof rawComm.marketingUpdates === 'boolean'
              ? rawComm.marketingUpdates
              : fallback.commPrefs.marketingUpdates,
        }
      : fallback.commPrefs;

    const rawSessions = safeRecordArray(parsed.sessions, fallback.sessions);
    const hasCurrentSession = rawSessions.some((s) => s.isCurrent === true);
    const safeSessions =
      rawSessions.length > 0 && hasCurrentSession ? rawSessions : fallback.sessions;

    return {
      version: PREVIEW_SCHEMA_VERSION,
      isAuthenticated:
        typeof parsed.isAuthenticated === 'boolean'
          ? parsed.isAuthenticated
          : fallback.isAuthenticated,
      profile: safeProfile,
      organization: safeOrganization,
      preferences: isPlainObject(parsed.preferences)
        ? { ...fallback.preferences, ...parsed.preferences }
        : fallback.preferences,
      commPrefs: safeCommPrefs,
      projects: safeRecordArray(parsed.projects, fallback.projects),
      requests: safeRecordArray(parsed.requests, fallback.requests),
      drafts: safeRecordArray(parsed.drafts, fallback.drafts),
      tickets: safeRecordArray(parsed.tickets, fallback.tickets),
      team: safeRecordArray(parsed.team, fallback.team),
      quotes: safeRecordArray(parsed.quotes, fallback.quotes),
      invoices: safeRecordArray(parsed.invoices, fallback.invoices),
      payments: safeRecordArray(parsed.payments, fallback.payments),
      subscriptions: safeRecordArray(parsed.subscriptions, fallback.subscriptions),
      meetings: safeRecordArray(parsed.meetings, fallback.meetings),
      notifications: safeRecordArray(parsed.notifications, fallback.notifications),
      activityLog: safeRecordArray(parsed.activityLog, fallback.activityLog),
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
