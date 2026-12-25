import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  mergeProgressSnapshots,
  type ProgressSyncSnapshot,
} from '../src/lib/progressSync';
import {
  listOfflinePdfs,
  removePdfOffline,
  savePdfOffline,
} from '../src/lib/offlineCache';

describe('Cross-device progress merge conflict handling', () => {
  const base = (overrides: Partial<ProgressSyncSnapshot> = {}): ProgressSyncSnapshot => ({
    uid: 'user-1',
    version: 1,
    updatedAt: '2026-12-25T10:00:00.000Z',
    bookmarksUpdatedAt: 1000,
    bookmarkedSubjectIds: ['bca-3002t'],
    pdfDocs: {
      '/resources/sem3/BCA-3002T_EndSem_Notes.pdf': {
        lastPage: 12,
        bookmarks: [3, 10],
        updatedAt: 2000,
      },
    },
    telemetry: {
      'bca-3002t': {
        timeSpentSec: 300,
        notesMaxPage: 12,
        notesTotalPages: 52,
        notesReadEnd: false,
        papersReadEnd: false,
        videosOpened: 1,
        lastStudiedAt: 2000,
      },
    },
    flashcards: {
      'bca-3002t': { c1: 'known' },
    },
    mocks: {
      'bca-1006t': { scorePct: 75, completedAt: 1500 },
    },
    recentSubjects: [
      { id: 'bca-3002t', degree: 'bca', sem: 3, code: 'BCA-3002T', title: 'DBMS', visitedAt: 2000 },
    ],
    ...overrides,
  });

  it('merges telemetry monotonically, unions PDF bookmarks, and picks newer PDF last-read page', () => {
    const local = base();
    const remote = base({
      bookmarksUpdatedAt: 5000,
      bookmarkedSubjectIds: ['bca-3004t'], // user deliberately replaced bookmarks on phone later
      pdfDocs: {
        '/resources/sem3/BCA-3002T_EndSem_Notes.pdf': {
          lastPage: 28,
          bookmarks: [10, 22],
          updatedAt: 5000,
        },
      },
      telemetry: {
        'bca-3002t': {
          timeSpentSec: 540,
          notesMaxPage: 28,
          notesTotalPages: 52,
          notesReadEnd: true,
          papersReadEnd: false,
          videosOpened: 0,
          lastStudiedAt: 5000,
        },
      },
      mocks: {
        'bca-1006t': { scorePct: 90, completedAt: 4000 },
      },
    });

    const merged = mergeProgressSnapshots(local, remote);

    // Newer bookmark removal/update wins
    expect(merged.bookmarkedSubjectIds).toEqual(['bca-3004t']);
    // Newer PDF lastPage wins, bookmarks merged cleanly
    expect(merged.pdfDocs['/resources/sem3/BCA-3002T_EndSem_Notes.pdf']).toEqual({
      lastPage: 28,
      bookmarks: [3, 10, 22],
      updatedAt: 5000,
    });
    // Monotonic max & OR completion
    expect(merged.telemetry['bca-3002t'].timeSpentSec).toBe(540);
    expect(merged.telemetry['bca-3002t'].videosOpened).toBe(1);
    expect(merged.telemetry['bca-3002t'].notesReadEnd).toBe(true);
    // Newer mock score kept
    expect(merged.mocks['bca-1006t'].scorePct).toBe(90);
  });

  it('preserves flashcard known mastery even if local device still marks revise', () => {
    const local = base({
      flashcards: {
        'bca-3002t': { c1: 'revise', c2: 'revise' },
      },
    });
    const remote = base({
      flashcards: {
        'bca-3002t': { c1: 'known', c3: 'known' },
      },
    });
    const merged = mergeProgressSnapshots(local, remote);
    expect(merged.flashcards['bca-3002t']).toEqual({
      c1: 'known',
      c2: 'revise',
      c3: 'known',
    });
  });
});

describe('Offline PDF CacheStorage, eviction detection & quota handling', () => {
  const store = new Map<string, Response>();
  let failPutWithQuota = false;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    store.clear();
    failPutWithQuota = false;

    const fakeCache = {
      match: vi.fn(async (req: RequestInfo) => {
        const k = typeof req === 'string' ? req : req.url;
        return store.get(k);
      }),
      put: vi.fn(async (req: RequestInfo, res: Response) => {
        if (failPutWithQuota) {
          const err = new Error('Storage quota exceeded');
          err.name = 'QuotaExceededError';
          throw err;
        }
        const k = typeof req === 'string' ? req : req.url;
        store.set(k, res);
      }),
      delete: vi.fn(async (req: RequestInfo) => {
        const k = typeof req === 'string' ? req : req.url;
        return store.delete(k);
      }),
    };

    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: {
        open: vi.fn(async () => fakeCache),
        delete: vi.fn(async () => {
          store.clear();
          return true;
        }),
      },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(new Uint8Array(2048), {
          status: 200,
          headers: {
            'content-length': '2048',
            'content-type': 'application/pdf',
          },
        })
      )
    );
  });

  it('saves, lists, detects browser eviction, and removes offline PDFs cleanly', async () => {
    const saved = await savePdfOffline('/resources/sem3/BCA-3002T_EndSem_Notes.pdf', 'DBMS Notes');
    expect(saved.ok).toBe(true);

    const listed = await listOfflinePdfs();
    expect(listed.items).toHaveLength(1);
    expect(listed.evictedCount).toBe(0);

    // Simulate OS/browser evicting the cached response behind our back
    store.clear();
    const afterEviction = await listOfflinePdfs();
    expect(afterEviction.items).toHaveLength(0);
    expect(afterEviction.evictedCount).toBe(1);

    // Re-save and explicitly remove
    await savePdfOffline('/resources/sem3/BCA-3002T_EndSem_Notes.pdf', 'DBMS Notes');
    const removed = await removePdfOffline('/resources/sem3/BCA-3002T_EndSem_Notes.pdf');
    expect(removed?.title).toBe('DBMS Notes');
  });

  it('handles QuotaExceededError gracefully without crashing', async () => {
    failPutWithQuota = true;
    const res = await savePdfOffline('/resources/sem3/BCA-3004T_EndSem_Notes.pdf', 'FE Notes');
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.reason).toBe('quota');
      expect(res.message).toMatch(/storage is full/i);
    }
  });
});
