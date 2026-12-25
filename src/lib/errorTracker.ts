/**
 * Lightweight, zero-backend client error tracker.
 * - Deduplicates repeated runtime errors within a 30s window.
 * - Persists a bounded structured ring buffer (last 25 errors) in localStorage for diagnostics.
 * - Zero dead network requests; exposes a clean subscriber hook for optional external reporting.
 */

export interface TrackedErrorRecord {
  id: string;
  name: string;
  message: string;
  stack?: string;
  source: 'boundary' | 'window' | 'promise' | 'handled';
  route: string;
  timestamp: string;
  context?: Record<string, string | number | boolean>;
}

const STORAGE_KEY = 'resence_error_log_v1';
const MAX_RECORDS = 25;
const DEDUP_WINDOW_MS = 30_000;

const recentFingerprints = new Map<string, number>();
type ErrorSubscriber = (record: TrackedErrorRecord) => void;
const subscribers = new Set<ErrorSubscriber>();
let listenersInstalled = false;

function makeFingerprint(name: string, message: string, source: string): string {
  return `${source}:${name}:${message.slice(0, 120)}`;
}

export function getTrackedErrors(): TrackedErrorRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TrackedErrorRecord[]) : [];
  } catch {
    return [];
  }
}

export function clearTrackedErrors(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function subscribeToTrackedErrors(fn: ErrorSubscriber): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

export function captureError(
  err: unknown,
  source: TrackedErrorRecord['source'] = 'handled',
  context?: Record<string, string | number | boolean>
): TrackedErrorRecord | null {
  if (typeof window === 'undefined') return null;

  const errorObj = err instanceof Error ? err : new Error(String(err ?? 'Unknown error'));
  const fp = makeFingerprint(errorObj.name, errorObj.message, source);
  const now = Date.now();
  const prev = recentFingerprints.get(fp);
  if (prev && now - prev < DEDUP_WINDOW_MS) {
    return null;
  }
  recentFingerprints.set(fp, now);
  if (recentFingerprints.size > 40) {
    const oldest = recentFingerprints.keys().next().value;
    if (oldest) recentFingerprints.delete(oldest);
  }

  const record: TrackedErrorRecord = {
    id: `err_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: errorObj.name.slice(0, 80),
    message: errorObj.message.slice(0, 400),
    stack: errorObj.stack ? errorObj.stack.slice(0, 800) : undefined,
    source,
    route: `${window.location.pathname}${window.location.search}`.slice(0, 200),
    timestamp: new Date(now).toISOString(),
    context,
  };

  try {
    const existing = getTrackedErrors();
    const next = [record, ...existing].slice(0, MAX_RECORDS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota exhaustion so error tracking never crashes the app
  }

  if (import.meta.env.DEV) {
    console.warn('[Resence ErrorTracker]', record);
  }

  subscribers.forEach((fn) => {
    try {
      fn(record);
    } catch {
      // Never propagate subscriber errors
    }
  });

  return record;
}

export function installGlobalErrorTracking(): void {
  if (typeof window === 'undefined' || listenersInstalled) return;
  listenersInstalled = true;

  window.addEventListener('error', (event) => {
    const err =
      event.error instanceof Error ? event.error : new Error(event.message || 'Window error');
    captureError(err, 'window', {
      filename: (event.filename || '').slice(0, 140),
      lineno: event.lineno || 0,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    captureError(event.reason ?? 'Unhandled promise rejection', 'promise');
  });
}
