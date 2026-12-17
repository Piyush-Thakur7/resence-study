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
}

export interface StudyStats {
  subjectsExplored: number;
  flashcardsMastered: number;
  flashcardsToRevise: number;
  mocksCompleted: number;
}

const RECENT_KEY = 'resence_recent_subjects_v1';
const EXPLORED_KEY = 'resence_explored_subjects_v1';
const FLASHCARDS_KEY = 'resence_flashcards_v1';
const MOCKS_KEY = 'resence_mocks_v1';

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
  } catch {
    // ignore storage quota/privacy issues
  }
}

export function getRecentSubjects(): RecentSubject[] {
  return readArray<RecentSubject>(RECENT_KEY).slice(0, 4);
}

export function recordRecentSubject(entry: Omit<RecentSubject, 'visitedAt'>): void {
  const existing = getRecentSubjects().filter((item) => item.id !== entry.id);
  const next: RecentSubject[] = [{ ...entry, visitedAt: Date.now() }, ...existing].slice(0, 4);
  writeJson(RECENT_KEY, next);

  const explored = readArray<string>(EXPLORED_KEY);
  if (!explored.includes(entry.id)) {
    writeJson(EXPLORED_KEY, [...explored, entry.id]);
  }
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

export function getCompletedMocks(): Record<string, MockResult> {
  return readDict<MockResult>(MOCKS_KEY);
}

export function recordMockCompletion(subjectId: string, scorePct: number): void {
  const store = getCompletedMocks();
  store[subjectId] = {
    scorePct: Math.max(0, Math.min(100, Math.round(scorePct))),
    completedAt: Date.now(),
  };
  writeJson(MOCKS_KEY, store);
}

export function getStudyStats(): StudyStats {
  const explored = readArray<string>(EXPLORED_KEY);
  const recents = getRecentSubjects();
  const fcStore = readDict<Record<string, FlashcardStatus>>(FLASHCARDS_KEY);
  const mocks = getCompletedMocks();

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
    subjectsExplored: Math.max(explored.length, recents.length),
    flashcardsMastered,
    flashcardsToRevise,
    mocksCompleted: Object.keys(mocks).length,
  };
}
