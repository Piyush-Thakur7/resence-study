import {
  getAllTelemetry,
  getBookmarkedSubjectIds,
  getCompletedMocks,
  getRecentSubjects,
  type FlashcardStatus,
  type MockResult,
  type RecentSubject,
  type SubjectStudyTelemetry,
} from './studyProgress';
import { getFirestoreDb, isFirebaseConfigured } from './firebase';

export interface SyncedPdfDocState {
  lastPage: number;
  bookmarks: number[];
  updatedAt: number;
}

export interface ProgressSyncSnapshot {
  uid: string;
  version: 1;
  updatedAt: string;
  bookmarksUpdatedAt: number;
  bookmarkedSubjectIds: string[];
  pdfDocs: Record<string, SyncedPdfDocState>;
  telemetry: Record<string, SubjectStudyTelemetry>;
  flashcards: Record<string, Record<string, FlashcardStatus>>;
  mocks: Record<string, MockResult>;
  recentSubjects: RecentSubject[];
}

const READER_PREFS_KEY = 'resence_pdf_reader_v1';
const TELEMETRY_KEY = 'resence_subject_telemetry_v2';
const FLASHCARDS_KEY = 'resence_flashcards_v1';
const MOCKS_KEY = 'resence_mocks_v1';
const BOOKMARKS_KEY = 'resence_bookmarked_subjects_v1';
const BOOKMARKS_TS_KEY = 'resence_bookmarks_updated_at_v1';
const RECENT_KEY = 'resence_recent_subjects_v1';

let pushTimer: number | null = null;
let activeSyncUid: string | null = null;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function markBookmarksUpdatedNow(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKMARKS_TS_KEY, String(Date.now()));
  } catch {
    // Ignore
  }
}

function getBookmarksUpdatedAt(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const n = Number(window.localStorage.getItem(BOOKMARKS_TS_KEY) || '0');
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function readLocalPdfDocs(): Record<string, SyncedPdfDocState> {
  const prefs = readJson<{
    docs?: Record<string, { lastPage?: number; bookmarks?: number[]; updatedAt?: number }>;
  }>(READER_PREFS_KEY, {});
  const out: Record<string, SyncedPdfDocState> = {};
  const entries = Object.entries(prefs.docs ?? {}).slice(0, 60);
  for (const [url, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    const lastPage =
      typeof val.lastPage === 'number' && val.lastPage >= 1 ? Math.floor(val.lastPage) : 1;
    const bookmarks = Array.isArray(val.bookmarks)
      ? Array.from(new Set(val.bookmarks.filter((n) => Number.isInteger(n) && n >= 1))).sort(
          (a, b) => a - b
        )
      : [];
    const updatedAt = typeof val.updatedAt === 'number' && val.updatedAt > 0 ? val.updatedAt : 0;
    out[url] = { lastPage, bookmarks, updatedAt };
  }
  return out;
}

export function buildLocalProgressSnapshot(uid: string): ProgressSyncSnapshot {
  const telemetryAll = getAllTelemetry();
  const telemetry: Record<string, SubjectStudyTelemetry> = {};
  for (const [k, v] of Object.entries(telemetryAll).slice(0, 60)) {
    telemetry[k] = v;
  }

  const fcAll = readJson<Record<string, Record<string, FlashcardStatus>>>(FLASHCARDS_KEY, {});
  const flashcards: Record<string, Record<string, FlashcardStatus>> = {};
  for (const [k, v] of Object.entries(fcAll).slice(0, 40)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flashcards[k] = v;
    }
  }

  const mocksAll = getCompletedMocks();
  const mocks: Record<string, MockResult> = {};
  for (const [k, v] of Object.entries(mocksAll).slice(0, 40)) {
    mocks[k] = v;
  }

  return {
    uid,
    version: 1,
    updatedAt: new Date().toISOString(),
    bookmarksUpdatedAt: getBookmarksUpdatedAt(),
    bookmarkedSubjectIds: getBookmarkedSubjectIds().slice(0, 60),
    pdfDocs: readLocalPdfDocs(),
    telemetry,
    flashcards,
    mocks,
    recentSubjects: getRecentSubjects().slice(0, 4),
  };
}

/**
 * Deterministic, conflict-safe merge between local device progress and remote Firestore snapshot.
 * - Monotonic counters (`timeSpentSec`, `notesMaxPage`, `videosOpened`) keep the maximum.
 * - Completion flags (`notesReadEnd`, `papersReadEnd`) preserve completion via logical OR.
 * - PDF last-read page picks the entry with the newer `updatedAt` timestamp (fallback max page);
 *   PDF page bookmarks merge as a deduplicated union.
 * - Subject bookmarks honor the newer `bookmarksUpdatedAt` timestamp so deliberate removals stick.
 */
export function mergeProgressSnapshots(
  local: ProgressSyncSnapshot,
  remote: Partial<ProgressSyncSnapshot>
): ProgressSyncSnapshot {
  const remoteBookmarksTs =
    typeof remote.bookmarksUpdatedAt === 'number' ? remote.bookmarksUpdatedAt : 0;
  const localBookmarksTs = local.bookmarksUpdatedAt || 0;

  let bookmarkedSubjectIds: string[];
  let bookmarksUpdatedAt: number;
  if (remoteBookmarksTs > localBookmarksTs && Array.isArray(remote.bookmarkedSubjectIds)) {
    bookmarkedSubjectIds = Array.from(new Set(remote.bookmarkedSubjectIds)).slice(0, 60);
    bookmarksUpdatedAt = remoteBookmarksTs;
  } else if (localBookmarksTs > remoteBookmarksTs) {
    bookmarkedSubjectIds = Array.from(new Set(local.bookmarkedSubjectIds)).slice(0, 60);
    bookmarksUpdatedAt = localBookmarksTs;
  } else {
    // Same or unset timestamp: safe union so neither device loses saved subjects
    bookmarkedSubjectIds = Array.from(
      new Set([...(local.bookmarkedSubjectIds ?? []), ...(remote.bookmarkedSubjectIds ?? [])])
    ).slice(0, 60);
    bookmarksUpdatedAt = Math.max(localBookmarksTs, remoteBookmarksTs);
  }

  // Merge PDF last-read page & bookmarks
  const pdfDocs: Record<string, SyncedPdfDocState> = {};
  const allPdfKeys = Array.from(
    new Set([...Object.keys(local.pdfDocs ?? {}), ...Object.keys(remote.pdfDocs ?? {})])
  ).slice(0, 60);
  for (const key of allPdfKeys) {
    const l = local.pdfDocs?.[key];
    const r = remote.pdfDocs?.[key];
    if (l && !r) {
      pdfDocs[key] = l;
    } else if (!l && r) {
      pdfDocs[key] = {
        lastPage: Math.max(1, Math.floor(r.lastPage || 1)),
        bookmarks: Array.isArray(r.bookmarks) ? Array.from(new Set(r.bookmarks)).sort((a, b) => a - b) : [],
        updatedAt: r.updatedAt || 0,
      };
    } else if (l && r) {
      const mergedBookmarks = Array.from(
        new Set([...(l.bookmarks ?? []), ...(r.bookmarks ?? [])])
      ).sort((a, b) => a - b);
      const lTs = l.updatedAt || 0;
      const rTs = r.updatedAt || 0;
      const lastPage =
        rTs > lTs
          ? Math.max(1, Math.floor(r.lastPage || 1))
          : lTs > rTs
          ? Math.max(1, Math.floor(l.lastPage || 1))
          : Math.max(l.lastPage || 1, r.lastPage || 1);
      pdfDocs[key] = {
        lastPage,
        bookmarks: mergedBookmarks,
        updatedAt: Math.max(lTs, rTs),
      };
    }
  }

  // Merge study telemetry monotonically
  const telemetry: Record<string, SubjectStudyTelemetry> = {};
  const allTelKeys = Array.from(
    new Set([...Object.keys(local.telemetry ?? {}), ...Object.keys(remote.telemetry ?? {})])
  ).slice(0, 60);
  for (const key of allTelKeys) {
    const l = local.telemetry?.[key];
    const r = remote.telemetry?.[key];
    if (l && !r) {
      telemetry[key] = l;
    } else if (!l && r) {
      telemetry[key] = r;
    } else if (l && r) {
      telemetry[key] = {
        timeSpentSec: Math.max(l.timeSpentSec || 0, r.timeSpentSec || 0),
        notesMaxPage: Math.max(l.notesMaxPage || 0, r.notesMaxPage || 0),
        notesTotalPages: Math.max(l.notesTotalPages || 0, r.notesTotalPages || 0),
        notesReadEnd: Boolean(l.notesReadEnd || r.notesReadEnd),
        papersReadEnd: Boolean(l.papersReadEnd || r.papersReadEnd),
        videosOpened: Math.max(l.videosOpened || 0, r.videosOpened || 0),
        lastStudiedAt: Math.max(l.lastStudiedAt || 0, r.lastStudiedAt || 0),
      };
    }
  }

  // Merge flashcards (per subject + card; 'known' preserved if already mastered on either device)
  const flashcards: Record<string, Record<string, FlashcardStatus>> = {};
  const allFcKeys = Array.from(
    new Set([...Object.keys(local.flashcards ?? {}), ...Object.keys(remote.flashcards ?? {})])
  ).slice(0, 40);
  for (const subId of allFcKeys) {
    const mergedMap: Record<string, FlashcardStatus> = {
      ...(remote.flashcards?.[subId] ?? {}),
      ...(local.flashcards?.[subId] ?? {}),
    };
    flashcards[subId] = mergedMap;
  }

  // Merge completed mocks (newer completedAt wins)
  const mocks: Record<string, MockResult> = {};
  const allMockKeys = Array.from(
    new Set([...Object.keys(local.mocks ?? {}), ...Object.keys(remote.mocks ?? {})])
  ).slice(0, 40);
  for (const subId of allMockKeys) {
    const l = local.mocks?.[subId];
    const r = remote.mocks?.[subId];
    if (l && !r) mocks[subId] = l;
    else if (!l && r) mocks[subId] = r;
    else if (l && r) {
      mocks[subId] = (r.completedAt || 0) > (l.completedAt || 0) ? r : l;
    }
  }

  // Merge recent subjects (dedupe by id, keep latest visitedAt, top 4)
  const recentMap = new Map<string, RecentSubject>();
  for (const item of [...(remote.recentSubjects ?? []), ...(local.recentSubjects ?? [])]) {
    if (!item || !item.id) continue;
    const prev = recentMap.get(item.id);
    if (!prev || (item.visitedAt || 0) > (prev.visitedAt || 0)) {
      recentMap.set(item.id, item);
    }
  }
  const recentSubjects = Array.from(recentMap.values())
    .sort((a, b) => (b.visitedAt || 0) - (a.visitedAt || 0))
    .slice(0, 4);

  return {
    uid: local.uid,
    version: 1,
    updatedAt: new Date().toISOString(),
    bookmarksUpdatedAt,
    bookmarkedSubjectIds,
    pdfDocs,
    telemetry,
    flashcards,
    mocks,
    recentSubjects,
  };
}

export function applyMergedProgressLocally(merged: ProgressSyncSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(merged.bookmarkedSubjectIds));
    window.localStorage.setItem(BOOKMARKS_TS_KEY, String(merged.bookmarksUpdatedAt || 0));
    window.localStorage.setItem(TELEMETRY_KEY, JSON.stringify(merged.telemetry));
    window.localStorage.setItem(FLASHCARDS_KEY, JSON.stringify(merged.flashcards));
    window.localStorage.setItem(MOCKS_KEY, JSON.stringify(merged.mocks));
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(merged.recentSubjects));

    // Preserve local fontSize & nightMode while updating merged PDF pages/bookmarks
    const existingPrefs = readJson<{
      fontSize?: number;
      nightMode?: boolean;
      docs?: Record<string, SyncedPdfDocState>;
    }>(READER_PREFS_KEY, {});
    window.localStorage.setItem(
      READER_PREFS_KEY,
      JSON.stringify({
        fontSize: existingPrefs.fontSize ?? 16,
        nightMode: existingPrefs.nightMode ?? false,
        docs: merged.pdfDocs,
      })
    );

    window.dispatchEvent(new CustomEvent('resence-progress-updated'));
  } catch {
    // Ignore storage quota failure
  }
}

export async function syncProgressOnSignIn(uid: string): Promise<boolean> {
  if (!uid || !isFirebaseConfigured) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  activeSyncUid = uid;
  try {
    const db = await getFirestoreDb();
    if (!db) return false;
    const { doc, getDoc, setDoc } = await import('firebase/firestore');
    const syncRef = doc(db, 'users', uid, 'sync', 'progress');
    const localSnap = buildLocalProgressSnapshot(uid);

    const remoteDoc = await getDoc(syncRef);
    const merged = remoteDoc.exists()
      ? mergeProgressSnapshots(localSnap, remoteDoc.data() as Partial<ProgressSyncSnapshot>)
      : localSnap;

    applyMergedProgressLocally(merged);
    await setDoc(syncRef, merged);
    return true;
  } catch {
    // Offline or transient Firestore error: local progress remains intact
    return false;
  }
}

export function scheduleProgressCloudPush(uid: string | null): void {
  if (!uid || !isFirebaseConfigured) return;
  if (typeof window === 'undefined') return;
  activeSyncUid = uid;

  if (pushTimer !== null) {
    window.clearTimeout(pushTimer);
  }
  pushTimer = window.setTimeout(async () => {
    pushTimer = null;
    if (!activeSyncUid || activeSyncUid !== uid) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    try {
      const db = await getFirestoreDb();
      if (!db) return;
      const { doc, setDoc } = await import('firebase/firestore');
      const snapshot = buildLocalProgressSnapshot(uid);
      await setDoc(doc(db, 'users', uid, 'sync', 'progress'), snapshot);
    } catch {
      // Non-blocking best-effort sync; retries on next change or sign-in
    }
  }, 3000);
}

export function stopProgressCloudSync(): void {
  activeSyncUid = null;
  if (pushTimer !== null) {
    window.clearTimeout(pushTimer);
    pushTimer = null;
  }
}
