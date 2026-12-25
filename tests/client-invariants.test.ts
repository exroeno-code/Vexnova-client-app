import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import type { PersistedClientState, Project } from '../src/domain/models';
import {
  canRevokeSession,
  isQuoteDecidable,
  normalizeKenyanMpesaPhone,
  recalculateProjectProgress,
  sanitizeDownloadFileName,
} from '../src/lib/clientHelpers';
import {
  isSafeAvatarUrl,
  loadPersistedState,
  PREVIEW_SCHEMA_VERSION,
  PREVIEW_STORAGE_KEY,
} from '../src/lib/previewStorage';
import {
  DISPLAY_NAME_MAX_LENGTH,
  isValidEmail,
  normalizeDisplayName,
} from '../src/lib/profile';

const originalWindow = globalThis.window;

function makeMemoryWindow(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial));
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
  return { localStorage: mockStorage } as unknown as Window & typeof globalThis;
}

function makeFallbackState(): PersistedClientState {
  return {
    version: PREVIEW_SCHEMA_VERSION,
    isAuthenticated: false,
    profile: {
      userId: 'user-fallback',
      displayName: 'Default Client',
      email: 'client@example.com',
      avatarUrl: null,
    },
    organization: {
      companyName: 'Meridian Holdings',
      industry: 'Logistics',
      billingEmail: 'finance@meridian.example',
      phone: '+254 712 345 678',
      country: 'Kenya',
      taxId: 'P051948271Z',
    },
    preferences: {
      statusChanges: { push: true, email: true },
      replies: { push: true, email: true },
      quotesAndInvoices: { push: true, email: true },
      milestones: { push: true, email: false },
    },
    commPrefs: {
      preferredChannel: 'In-App',
      quietHoursEnabled: true,
      quietHoursWindow: '20:00 – 07:00 EAT',
      marketingUpdates: false,
    },
    projects: [],
    requests: [],
    drafts: [],
    tickets: [],
    team: [],
    quotes: [],
    invoices: [],
    payments: [],
    subscriptions: [],
    meetings: [],
    notifications: [],
    activityLog: [],
    sessions: [
      {
        id: 'sess-current',
        device: 'This browser',
        browserOrApp: 'Chrome',
        location: 'Nairobi, Kenya',
        lastActive: 'Active now',
        isCurrent: true,
      },
    ],
  };
}

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: 'proj-1',
    code: 'VX-204',
    title: 'Partner Portal',
    divisionId: 'software-engineering',
    divisionName: 'Software Engineering',
    summary: 'Portal build',
    status: 'Active',
    progressPercent: 42,
    leadContact: 'Lead Engineer',
    targetWindow: 'Q1 2027',
    updatedLabel: 'Today',
    milestones: [
      { id: 'm1', title: 'Discovery', targetDate: 'Dec 1', state: 'completed', summary: 'Done' },
      { id: 'm2', title: 'Build', targetDate: 'Dec 20', state: 'active', summary: 'WIP' },
    ],
    tasks: [
      {
        id: 't1',
        title: 'API Sync',
        assignee: 'Dev',
        dueDate: 'Dec 15',
        subtasks: [
          { id: 's1', title: 'Schema', completed: true },
          { id: 's2', title: 'Retries', completed: false },
        ],
      },
    ],
    comments: [],
    deliverables: [],
    updates: [],
    documents: [],
    ...overrides,
  };
}

afterEach(() => {
  Object.defineProperty(globalThis, 'window', {
    value: originalWindow,
    configurable: true,
    writable: true,
  });
});

describe('profile invariants', () => {
  it('strips control chars, collapses whitespace, and caps displayName at 80 chars', () => {
    assert.equal(normalizeDisplayName('  Jane\u0000\n  Doe\t\u007F '), 'Jane Doe');
    const longName = 'A'.repeat(120);
    assert.equal(normalizeDisplayName(longName).length, DISPLAY_NAME_MAX_LENGTH);
  });

  it('validates email shape and length bounds', () => {
    assert.equal(isValidEmail('  Client@Example.com '), true);
    assert.equal(isValidEmail('not-an-email'), false);
    assert.equal(isValidEmail(`${'a'.repeat(250)}@example.com`), false);
  });
});

describe('avatar URL safety', () => {
  it('allows safe raster base64, relative paths, and https URLs', () => {
    assert.equal(isSafeAvatarUrl('/assets/aistudio/vexnova-oauth-logo-120_cb67dea2.png'), true);
    assert.equal(isSafeAvatarUrl('https://cdn.example.com/avatar.png'), true);
    assert.equal(isSafeAvatarUrl('data:image/png;base64,iVBORw0KGgo='), true);
    assert.equal(isSafeAvatarUrl('data:image/jpeg;base64,/9j/4AAQ='), true);
    assert.equal(isSafeAvatarUrl('data:image/webp;base64,UklGRg=='), true);
  });

  it('rejects javascript:, SVG data URLs, protocol-relative URLs, and http:', () => {
    assert.equal(isSafeAvatarUrl('javascript:alert(1)'), false);
    assert.equal(isSafeAvatarUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
    assert.equal(isSafeAvatarUrl('//evil.example/a.png'), false);
    assert.equal(isSafeAvatarUrl('http://insecure.example/a.png'), false);
  });
});

describe('storage hydration hardening', () => {
  it('returns fallback on schema version mismatch or corrupt JSON', () => {
    const fallback = makeFallbackState();
    Object.defineProperty(globalThis, 'window', {
      value: makeMemoryWindow({
        [PREVIEW_STORAGE_KEY]: JSON.stringify({ version: 999, isAuthenticated: true }),
      }),
      configurable: true,
    });
    assert.equal(loadPersistedState(fallback).isAuthenticated, false);

    Object.defineProperty(globalThis, 'window', {
      value: makeMemoryWindow({ [PREVIEW_STORAGE_KEY]: '{not-json' }),
      configurable: true,
    });
    assert.equal(loadPersistedState(fallback).profile.displayName, 'Default Client');
  });

  it('sanitizes profile, org fields, commPrefs, malformed arrays, and preserves a current session', () => {
    const fallback = makeFallbackState();
    const payload = {
      version: PREVIEW_SCHEMA_VERSION,
      isAuthenticated: true,
      profile: {
        userId: 'u-1',
        displayName: `  ${'Z'.repeat(100)}\u0007 `,
        email: 'user@example.com',
        avatarUrl: 'data:image/svg+xml;base64,PHN2Zz4=',
      },
      organization: {
        companyName: `ACME\u0000Corp${'X'.repeat(200)}`,
        industry: 'Tech',
        billingEmail: 'billing@acme.example',
        phone: '+254700000000',
        country: 'Kenya',
        taxId: 'A123',
      },
      commPrefs: {
        preferredChannel: 'CarrierPigeon',
        quietHoursEnabled: false,
        quietHoursWindow: '22:00 - 06:00',
        marketingUpdates: true,
      },
      projects: [{ id: 'p-1', code: 'VX-1' }, { code: 'missing-id' }, 'bad'],
      sessions: [
        { id: 'sess-old', device: 'Old phone', browserOrApp: 'Safari', location: 'Mombasa', lastActive: '1d ago', isCurrent: false },
      ],
    };

    Object.defineProperty(globalThis, 'window', {
      value: makeMemoryWindow({ [PREVIEW_STORAGE_KEY]: JSON.stringify(payload) }),
      configurable: true,
    });

    const loaded = loadPersistedState(fallback);
    assert.equal(loaded.profile.displayName.length, DISPLAY_NAME_MAX_LENGTH);
    assert.equal(loaded.profile.avatarUrl, fallback.profile.avatarUrl);
    assert.equal(loaded.organization.companyName.length, 120);
    assert.equal(loaded.organization.companyName.includes('\u0000'), false);
    assert.equal(loaded.commPrefs.preferredChannel, 'In-App');
    assert.equal(loaded.commPrefs.marketingUpdates, true);
    assert.equal(loaded.projects.length, 1);
    assert.equal(loaded.projects[0].id, 'p-1');
    assert.equal(loaded.sessions.some((s) => s.isCurrent), true);
  });
});

describe('M-Pesa and download helpers', () => {
  it('normalizes valid Kenyan M-Pesa phone formats and rejects invalid inputs', () => {
    assert.equal(normalizeKenyanMpesaPhone('0712 345 678'), '254712345678');
    assert.equal(normalizeKenyanMpesaPhone('0112345678'), '254112345678');
    assert.equal(normalizeKenyanMpesaPhone('+254712345678'), '254712345678');
    assert.equal(normalizeKenyanMpesaPhone('254712345678'), '254712345678');
    assert.equal(normalizeKenyanMpesaPhone('712345678'), '254712345678');
    assert.equal(normalizeKenyanMpesaPhone('0812345678'), null);
    assert.equal(normalizeKenyanMpesaPhone('12345'), null);
  });

  it('sanitizes download filenames against traversal and illegal characters', () => {
    assert.equal(sanitizeDownloadFileName('../../etc/passwd'), '_.._etc_passwd');
    assert.equal(sanitizeDownloadFileName('Report:Q4*2026?.pdf\u0000'), 'Report_Q4_2026_.pdf');
    assert.equal(sanitizeDownloadFileName('...'), 'vexnova_document.txt');
  });
});

describe('project progress and state guards', () => {
  it('recalculates project progress from milestones and subtasks', () => {
    assert.equal(recalculateProjectProgress(makeProject()), 50);
    assert.equal(
      recalculateProjectProgress(makeProject({ milestones: [], tasks: [], progressPercent: 77 })),
      77
    );
  });

  it('enforces quote decidability and current-session revocation protection', () => {
    assert.equal(isQuoteDecidable('Pending'), true);
    assert.equal(isQuoteDecidable('Revision Requested'), true);
    assert.equal(isQuoteDecidable('Accepted'), false);
    assert.equal(isQuoteDecidable('Declined'), false);

    assert.equal(canRevokeSession({ isCurrent: false }), true);
    assert.equal(canRevokeSession({ isCurrent: true }), false);
  });
});
