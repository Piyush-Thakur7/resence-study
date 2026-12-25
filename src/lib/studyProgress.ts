import type { DegreeKey } from './firebase';

export interface RecentSubject {
  id: string;
  degree: DegreeKey;
  sem: number;
  code: string;
  title: string;
  visitedAt: number;
}

export type FlashcardStatus = 'known' | 'revise';

export interface MockResult {
  scorePct: number;
  completedAt: number;
  answeredCount?: number;
  totalQuestions?: number;
}

export interface SubjectStudyTelemetry {
  timeSpentSec: number;
  notesMaxPage: number;
  notesTotalPages: number;
  notesReadEnd: boolean;
  papersReadEnd: boolean;
  videosOpened: number;
  lastStudiedAt: number;
}

export interface StudyStats {
  totalStudySeconds: number;
  subjectsCompleted: number;
  subjectsActive: number;
  notesCompletedCount: number;
  flashcardsMastered: number;
  flashcardsToRevise: number;
  mocksCompleted: number;
}

const RECENT_KEY = 'resence_recent_subjects_v1';
const TELEMETRY_KEY = 'resence_subject_telemetry_v2';
const FLASHCARDS_KEY = 'resence_flashcards_v1';
const MOCKS_KEY = 'resence_mocks_v1';
const BOOKMARKS_KEY = 'resence_bookmarked_subjects_v1';

const DEFAULT_TELEMETRY: SubjectStudyTelemetry = {
  timeSpentSec: 0,
  notesMaxPage: 0,
  notesTotalPages: 0,
  notesReadEnd: false,
  papersReadEnd: false,
  videosOpened: 0,
  lastStudiedAt: 0,
};

function readArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function readDict<T>(key: string): Record<string, T> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, T>;
  } catch {
    return {};
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('resence-progress-updated'));
  } catch {
    // ignore storage quota/privacy issues
  }
}

export function getRecentSubjects(): RecentSubject[] {
  return readArray<RecentSubject>(RECENT_KEY).slice(0, 4);
}

/** Records resume navigation breadcrumb ONLY (does not inflate completion/progress stats). */
export function recordRecentSubject(entry: Omit<RecentSubject, 'visitedAt'>): void {
  const existing = getRecentSubjects().filter((item) => item.id !== entry.id);
  const next: RecentSubject[] = [{ ...entry, visitedAt: Date.now() }, ...existing].slice(0, 4);
  writeJson(RECENT_KEY, next);
}

export function getAllTelemetry(): Record<string, SubjectStudyTelemetry> {
  return readDict<SubjectStudyTelemetry>(TELEMETRY_KEY);
}

export function getSubjectTelemetry(subjectId: string): SubjectStudyTelemetry {
  const all = getAllTelemetry();
  return { ...DEFAULT_TELEMETRY, ...(all[subjectId] ?? {}) };
}

/** Increments real active study seconds for a subject or aptitude workspace. */
export function addStudySeconds(subjectId: string, deltaSeconds: number): void {
  if (!subjectId || deltaSeconds <= 0) return;
  const store = getAllTelemetry();
  const prev = { ...DEFAULT_TELEMETRY, ...(store[subjectId] ?? {}) };
  store[subjectId] = {
    ...prev,
    timeSpentSec: prev.timeSpentSec + Math.round(deltaSeconds),
    lastStudiedAt: Date.now(),
  };
  writeJson(TELEMETRY_KEY, store);
}

/** Tracks real PDF reading depth & marks end-to-end completion when final page is reached. */
export function recordPdfProgress(
  subjectId: string,
  kind: 'notes' | 'papers',
  pageNum: number,
  numPages: number
): void {
  if (!subjectId || numPages <= 0) return;
  const store = getAllTelemetry();
  const prev = { ...DEFAULT_TELEMETRY, ...(store[subjectId] ?? {}) };
  const reachedEnd = pageNum >= numPages && numPages >= 2;
  store[subjectId] = {
    ...prev,
    notesMaxPage: kind === 'notes' ? Math.max(prev.notesMaxPage, pageNum) : prev.notesMaxPage,
    notesTotalPages: kind === 'notes' ? Math.max(prev.notesTotalPages, numPages) : prev.notesTotalPages,
    notesReadEnd: prev.notesReadEnd || (kind === 'notes' && reachedEnd),
    papersReadEnd: prev.papersReadEnd || (kind === 'papers' && reachedEnd),
    lastStudiedAt: Date.now(),
  };
  writeJson(TELEMETRY_KEY, store);
}

export function recordVideoWatch(subjectId: string): void {
  if (!subjectId) return;
  const store = getAllTelemetry();
  const prev = { ...DEFAULT_TELEMETRY, ...(store[subjectId] ?? {}) };
  store[subjectId] = {
    ...prev,
    videosOpened: prev.videosOpened + 1,
    lastStudiedAt: Date.now(),
  };
  writeJson(TELEMETRY_KEY, store);
}

export function getFlashcardMap(subjectId: string): Record<string, FlashcardStatus> {
  const store = readDict<Record<string, FlashcardStatus>>(FLASHCARDS_KEY);
  const map = store[subjectId];
  return typeof map === 'object' && map !== null && !Array.isArray(map) ? map : {};
}

export function setFlashcardStatus(
  subjectId: string,
  cardId: string,
  status: FlashcardStatus | null
): Record<string, FlashcardStatus> {
  const store = readDict<Record<string, FlashcardStatus>>(FLASHCARDS_KEY);
  const prevMap = store[subjectId];
  const current =
    typeof prevMap === 'object' && prevMap !== null && !Array.isArray(prevMap)
      ? { ...prevMap }
      : {};
  if (status === null) {
    delete current[cardId];
  } else {
    current[cardId] = status;
  }
  store[subjectId] = current;
  writeJson(FLASHCARDS_KEY, store);
  return current;
}

export function clearFlashcardMap(subjectId: string): void {
  const store = readDict<Record<string, FlashcardStatus>>(FLASHCARDS_KEY);
  delete store[subjectId];
  writeJson(FLASHCARDS_KEY, store);
}

export function restoreFlashcardMap(
  subjectId: string,
  snapshot: Record<string, FlashcardStatus>
): void {
  const store = readDict<Record<string, FlashcardStatus>>(FLASHCARDS_KEY);
  store[subjectId] = { ...snapshot };
  writeJson(FLASHCARDS_KEY, store);
}

export function getBookmarkedSubjectIds(): string[] {
  return readArray<string>(BOOKMARKS_KEY);
}

export function setBookmarkedSubjectIds(ids: string[]): string[] {
  const unique = Array.from(new Set(ids)).slice(0, 60);
  try {
    window.localStorage.setItem('resence_bookmarks_updated_at_v1', String(Date.now()));
  } catch {
    // Ignore
  }
  writeJson(BOOKMARKS_KEY, unique);
  return unique;
}

export function toggleBookmarkedSubject(subjectId: string): {
  ids: string[];
  bookmarked: boolean;
} {
  const prev = getBookmarkedSubjectIds();
  const exists = prev.includes(subjectId);
  const next = exists ? prev.filter((id) => id !== subjectId) : [subjectId, ...prev];
  return { ids: setBookmarkedSubjectIds(next), bookmarked: !exists };
}

export function getCompletedMocks(): Record<string, MockResult> {
  return readDict<MockResult>(MOCKS_KEY);
}

export function recordMockCompletion(
  subjectId: string,
  scorePct: number,
  answeredCount?: number,
  totalQuestions?: number
): void {
  const store = getCompletedMocks();
  store[subjectId] = {
    scorePct: Math.max(0, Math.min(100, Math.round(scorePct))),
    completedAt: Date.now(),
    answeredCount,
    totalQuestions,
  };
  writeJson(MOCKS_KEY, store);
}

/** True end-to-end completion requires real reading/test mastery AND time invested (no click-to-100%). */
export function isSubjectCompletedEndToEnd(
  subjectId: string,
  telemetry: SubjectStudyTelemetry,
  mocks: Record<string, MockResult>
): boolean {
  const hasMock = Boolean(mocks[subjectId]);
  if (telemetry.notesReadEnd && telemetry.timeSpentSec >= 120) return true;
  if (hasMock && telemetry.timeSpentSec >= 120) return true;
  return false;
}

export function formatStudyDuration(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const mins = Math.floor(totalSeconds / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
}

export function getStudyStats(): StudyStats {
  const telemetryMap = getAllTelemetry();
  const fcStore = readDict<Record<string, FlashcardStatus>>(FLASHCARDS_KEY);
  const mocks = getCompletedMocks();

  let totalStudySeconds = 0;
  let subjectsCompleted = 0;
  let subjectsActive = 0;
  let notesCompletedCount = 0;

  Object.entries(telemetryMap).forEach(([id, t]) => {
    totalStudySeconds += t.timeSpentSec || 0;
    if (t.notesReadEnd) notesCompletedCount += 1;
    if (id !== 'aptitude') {
      if ((t.timeSpentSec || 0) >= 60 || t.notesReadEnd || t.papersReadEnd || Boolean(mocks[id])) {
        subjectsActive += 1;
      }
      if (isSubjectCompletedEndToEnd(id, t, mocks)) {
        subjectsCompleted += 1;
      }
    }
  });

  let flashcardsMastered = 0;
  let flashcardsToRevise = 0;
  Object.values(fcStore).forEach((map) => {
    if (typeof map === 'object' && map !== null && !Array.isArray(map)) {
      Object.values(map).forEach((status) => {
        if (status === 'known') flashcardsMastered += 1;
        else if (status === 'revise') flashcardsToRevise += 1;
      });
    }
  });

  return {
    totalStudySeconds,
    subjectsCompleted,
    subjectsActive,
    notesCompletedCount,
    flashcardsMastered,
    flashcardsToRevise,
    mocksCompleted: Object.keys(mocks).length,
  };
}
