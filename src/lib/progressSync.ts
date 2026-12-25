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
export const BOOKMARKS_TS_KEY = 'resence_bookmarks_updated_at_v1';
const RECENT_KEY = 'resence_recent_subjects_v1';

let pushTimer: number | null = null;
let activeSyncUid: string | null = null;
let initialSyncCompletedUid: string | null = null;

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

function getBookmarksUpdatedAt(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const n = Number(window.localStorage.getItem(BOOKMARKS_TS_KEY) || '0');
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function sanitizeStringArray(arr: unknown, max: number): string[] {
  if (!Array.isArray(arr)) return [];
  return Array.from(
    new Set(arr.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))
  ).slice(0, max);
}

function sanitizePageNumbers(arr: unknown): number[] {
  if (!Array.isArray(arr)) return [];
  return Array.from(
    new Set(
      arr.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1)
    )
  ).sort((a, b) => a - b);
}

function readLocalPdfDocs(): Record<string, SyncedPdfDocState> {
  const prefs = readJson<{
    docs?: Record<string, { lastPage?: number; bookmarks?: number[]; updatedAt?: number }>;
  }>(READER_PREFS_KEY, {});
  const out: Record<string, SyncedPdfDocState> = {};
  const entries = Object.entries(prefs.docs ?? {})
    .sort(([, a], [, b]) => (b?.updatedAt || 0) - (a?.updatedAt || 0))
    .slice(0, 60);
  for (const [url, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    const lastPage =
      typeof val.lastPage === 'number' && val.lastPage >= 1 ? Math.floor(val.lastPage) : 1;
    const bookmarks = sanitizePageNumbers(val.bookmarks);
    const updatedAt = typeof val.updatedAt === 'number' && val.updatedAt > 0 ? val.updatedAt : 0;
    out[url] = { lastPage, bookmarks, updatedAt };
  }
  return out;
}

export function buildLocalProgressSnapshot(uid: string): ProgressSyncSnapshot {
  const telemetryAll = getAllTelemetry();
  const telemetry: Record<string, SubjectStudyTelemetry> = {};
  for (const [k, v] of Object.entries(telemetryAll)
    .sort(([, a], [, b]) => (b?.lastStudiedAt || 0) - (a?.lastStudiedAt || 0))
    .slice(0, 60)) {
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
  for (const [k, v] of Object.entries(mocksAll)
    .sort(([, a], [, b]) => (b?.completedAt || 0) - (a?.completedAt || 0))
    .slice(0, 40)) {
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
 * - Flashcards preserve `'known'` mastery if either device mastered a card.
 * - PDF last-read page picks the newer `updatedAt` timestamp (fallback max page); bookmarks union.
 * - Subject bookmarks honor the newer `bookmarksUpdatedAt` timestamp so deliberate removals stick.
 * - Bounded maps sort by recency before slicing so newer remote entries are never dropped.
 */
export function mergeProgressSnapshots(
  local: ProgressSyncSnapshot,
  remote: Partial<ProgressSyncSnapshot>
): ProgressSyncSnapshot {
  const remoteBookmarksTs =
    typeof remote.bookmarksUpdatedAt === 'number' && Number.isFinite(remote.bookmarksUpdatedAt)
      ? remote.bookmarksUpdatedAt
      : 0;
  const localBookmarksTs = local.bookmarksUpdatedAt || 0;
  const remoteBookmarks = sanitizeStringArray(remote.bookmarkedSubjectIds, 60);
  const localBookmarks = sanitizeStringArray(local.bookmarkedSubjectIds, 60);

  let bookmarkedSubjectIds: string[];
  let bookmarksUpdatedAt: number;
  if (remoteBookmarksTs > localBookmarksTs && Array.isArray(remote.bookmarkedSubjectIds)) {
    bookmarkedSubjectIds = remoteBookmarks;
    bookmarksUpdatedAt = remoteBookmarksTs;
  } else if (localBookmarksTs > remoteBookmarksTs) {
    bookmarkedSubjectIds = localBookmarks;
    bookmarksUpdatedAt = localBookmarksTs;
  } else {
    bookmarkedSubjectIds = sanitizeStringArray([...localBookmarks, ...remoteBookmarks], 60);
    bookmarksUpdatedAt = Math.max(localBookmarksTs, remoteBookmarksTs);
  }

  // Merge PDF last-read page & bookmarks, then keep top 60 most recently touched
  const pdfMergedEntries: Array<[string, SyncedPdfDocState]> = [];
  const allPdfKeys = new Set([
    ...Object.keys(local.pdfDocs ?? {}),
    ...Object.keys(remote.pdfDocs && typeof remote.pdfDocs === 'object' ? remote.pdfDocs : {}),
  ]);
  for (const key of allPdfKeys) {
    const l = local.pdfDocs?.[key];
    const r = remote.pdfDocs?.[key];
    if (l && !r) {
      pdfMergedEntries.push([key, l]);
    } else if (!l && r && typeof r === 'object') {
      pdfMergedEntries.push([
        key,
        {
          lastPage: Math.max(1, Math.floor(Number(r.lastPage) || 1)),
          bookmarks: sanitizePageNumbers(r.bookmarks),
          updatedAt: Number(r.updatedAt) || 0,
        },
      ]);
    } else if (l && r && typeof r === 'object') {
      const mergedBookmarks = sanitizePageNumbers([...(l.bookmarks ?? []), ...(r.bookmarks ?? [])]);
      const lTs = l.updatedAt || 0;
      const rTs = Number(r.updatedAt) || 0;
      const rPage = Math.max(1, Math.floor(Number(r.lastPage) || 1));
      const lastPage = rTs > lTs ? rPage : lTs > rTs ? l.lastPage : Math.max(l.lastPage, rPage);
      pdfMergedEntries.push([
        key,
        {
          lastPage,
          bookmarks: mergedBookmarks,
          updatedAt: Math.max(lTs, rTs),
        },
      ]);
    }
  }
  const pdfDocs: Record<string, SyncedPdfDocState> = Object.fromEntries(
    pdfMergedEntries.sort(([, a], [, b]) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 60)
  );

  // Merge study telemetry monotonically, keeping top 60 most recently studied
  const telEntries: Array<[string, SubjectStudyTelemetry]> = [];
  const allTelKeys = new Set([
    ...Object.keys(local.telemetry ?? {}),
    ...Object.keys(remote.telemetry && typeof remote.telemetry === 'object' ? remote.telemetry : {}),
  ]);
  for (const key of allTelKeys) {
    const l = local.telemetry?.[key];
    const r = remote.telemetry?.[key];
    if (l && !r) {
      telEntries.push([key, l]);
    } else if (!l && r && typeof r === 'object') {
      telEntries.push([key, r]);
    } else if (l && r && typeof r === 'object') {
      telEntries.push([
        key,
        {
          timeSpentSec: Math.max(l.timeSpentSec || 0, r.timeSpentSec || 0),
          notesMaxPage: Math.max(l.notesMaxPage || 0, r.notesMaxPage || 0),
          notesTotalPages: Math.max(l.notesTotalPages || 0, r.notesTotalPages || 0),
          notesReadEnd: Boolean(l.notesReadEnd || r.notesReadEnd),
          papersReadEnd: Boolean(l.papersReadEnd || r.papersReadEnd),
          videosOpened: Math.max(l.videosOpened || 0, r.videosOpened || 0),
          lastStudiedAt: Math.max(l.lastStudiedAt || 0, r.lastStudiedAt || 0),
        },
      ]);
    }
  }
  const telemetry: Record<string, SubjectStudyTelemetry> = Object.fromEntries(
    telEntries.sort(([, a], [, b]) => (b.lastStudiedAt || 0) - (a.lastStudiedAt || 0)).slice(0, 60)
  );

  // Merge flashcards: preserve 'known' mastery if either device already mastered the card
  const flashcards: Record<string, Record<string, FlashcardStatus>> = {};
  const allFcKeys = Array.from(
    new Set([
      ...Object.keys(local.flashcards ?? {}),
      ...Object.keys(
        remote.flashcards && typeof remote.flashcards === 'object' ? remote.flashcards : {}
      ),
    ])
  ).slice(0, 40);
  for (const subId of allFcKeys) {
    const lMap = local.flashcards?.[subId] ?? {};
    const rMap =
      remote.flashcards?.[subId] && typeof remote.flashcards[subId] === 'object'
        ? remote.flashcards[subId]
        : {};
    const mergedMap: Record<string, FlashcardStatus> = {};
    const cardIds = new Set([...Object.keys(rMap), ...Object.keys(lMap)]);
    for (const cid of cardIds) {
      const lv = lMap[cid];
      const rv = rMap[cid];
      if (lv === 'known' || rv === 'known') {
        mergedMap[cid] = 'known';
      } else if (lv === 'revise' || rv === 'revise') {
        mergedMap[cid] = 'revise';
      }
    }
    flashcards[subId] = mergedMap;
  }

  // Merge completed mocks (newer completedAt wins, top 40 most recent)
  const mockEntries: Array<[string, MockResult]> = [];
  const allMockKeys = new Set([
    ...Object.keys(local.mocks ?? {}),
    ...Object.keys(remote.mocks && typeof remote.mocks === 'object' ? remote.mocks : {}),
  ]);
  for (const subId of allMockKeys) {
    const l = local.mocks?.[subId];
    const r = remote.mocks?.[subId];
    if (l && !r) mockEntries.push([subId, l]);
    else if (!l && r && typeof r === 'object') mockEntries.push([subId, r]);
    else if (l && r && typeof r === 'object') {
      mockEntries.push([subId, (r.completedAt || 0) > (l.completedAt || 0) ? r : l]);
    }
  }
  const mocks: Record<string, MockResult> = Object.fromEntries(
    mockEntries.sort(([, a], [, b]) => (b.completedAt || 0) - (a.completedAt || 0)).slice(0, 40)
  );

  // Merge recent subjects (dedupe by id, keep latest visitedAt, top 4)
  const recentMap = new Map<string, RecentSubject>();
  const remoteRecent = Array.isArray(remote.recentSubjects) ? remote.recentSubjects : [];
  for (const item of [...remoteRecent, ...(local.recentSubjects ?? [])]) {
    if (!item || typeof item.id !== 'string') continue;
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

    // Mark event as originating from remote sync so listeners do not immediately re-push
    window.dispatchEvent(
      new CustomEvent('resence-progress-updated', { detail: { source: 'sync' } })
    );
  } catch {
    // Ignore storage quota failure
  }
}

/**
 * Performs a safe read-merge-write against Firestore (`users/{uid}/sync/progress`),
 * aborting cleanly if the user signs out mid-flight so stale progress never leaks.
 */
async function performReadMergeWrite(uid: string): Promise<boolean> {
  if (!uid || !isFirebaseConfigured) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;

  try {
    const db = await getFirestoreDb();
    if (!db || activeSyncUid !== uid) return false;
    const { doc, getDoc, setDoc } = await import('firebase/firestore');
    if (activeSyncUid !== uid) return false;

    const syncRef = doc(db, 'users', uid, 'sync', 'progress');
    const remoteDoc = await getDoc(syncRef);
    if (activeSyncUid !== uid) return false;

    const localSnap = buildLocalProgressSnapshot(uid);
    const merged = remoteDoc.exists()
      ? mergeProgressSnapshots(localSnap, remoteDoc.data() as Partial<ProgressSyncSnapshot>)
      : localSnap;

    applyMergedProgressLocally(merged);
    await setDoc(syncRef, merged);
    if (activeSyncUid === uid) {
      initialSyncCompletedUid = uid;
    }
    return true;
  } catch {
    // Offline or transient Firestore error: local progress remains intact
    return false;
  }
}

export async function syncProgressOnSignIn(uid: string): Promise<boolean> {
  if (!uid) return false;
  activeSyncUid = uid;
  return performReadMergeWrite(uid);
}

export function scheduleProgressCloudPush(uid: string | null): void {
  if (!uid || !isFirebaseConfigured) return;
  if (typeof window === 'undefined') return;
  if (activeSyncUid !== uid) {
    activeSyncUid = uid;
  }

  if (pushTimer !== null) {
    window.clearTimeout(pushTimer);
  }
  pushTimer = window.setTimeout(async () => {
    pushTimer = null;
    if (!activeSyncUid || activeSyncUid !== uid) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    // Always perform read-merge-write (especially when initial sync hadn't completed or two devices are active)
    if (initialSyncCompletedUid !== uid) {
      await performReadMergeWrite(uid);
      return;
    }
    await performReadMergeWrite(uid);
  }, 3000);
}

export function stopProgressCloudSync(): void {
  activeSyncUid = null;
  initialSyncCompletedUid = null;
  if (pushTimer !== null) {
    window.clearTimeout(pushTimer);
    pushTimer = null;
  }
}
