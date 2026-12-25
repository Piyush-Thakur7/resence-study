/**
 * Offline PDF Cache & Storage Quota Manager
 * - Stores student-saved PDFs in CacheStorage (`resence-pdfs-v2`) matching `public/sw.js`.
 * - Tracks LRU metadata in localStorage (`resence_offline_pdfs_v1`).
 * - Handles Content-Type verification, storage quota limits, QuotaExceededError,
 *   and browser cache eviction gracefully.
 */

export const PDF_CACHE_NAME = 'resence-pdfs-v2';
const META_KEY = 'resence_offline_pdfs_v1';
const MAX_CACHED_PDFS = 25;
const MAX_SOFT_BYTES = 45 * 1024 * 1024; // 45 MB soft budget

export interface OfflinePdfMeta {
  url: string;
  title: string;
  sizeBytes: number;
  savedAt: number;
  lastAccessedAt: number;
}

export interface StorageSummary {
  savedCount: number;
  savedBytes: number;
  quotaBytes: number | null;
  usageBytes: number | null;
  supported: boolean;
}

export type SaveOfflineResult =
  | { ok: true; meta: OfflinePdfMeta; evictedTitles: string[] }
  | { ok: false; reason: 'unsupported' | 'network' | 'quota'; message: string };

function normalizePdfPath(url: string): string {
  try {
    const parsed = new URL(
      url,
      typeof window !== 'undefined' ? window.location.origin : 'https://study.resence.in'
    );
    return parsed.pathname;
  } catch {
    return url;
  }
}

export function isCacheStorageAvailable(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

function readMeta(): OfflinePdfMeta[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(META_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflinePdfMeta[]) : [];
  } catch {
    return [];
  }
}

function writeMeta(list: OfflinePdfMeta[], emit = true): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify(list));
    if (emit) {
      window.dispatchEvent(new CustomEvent('resence-offline-updated'));
    }
  } catch {
    // Ignore localStorage quota failure
  }
}

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = 'name' in err ? String((err as { name?: unknown }).name) : '';
  const msg = 'message' in err ? String((err as { message?: unknown }).message) : '';
  return /QuotaExceededError|NS_ERROR_DOM_QUOTA_REACHED|quota/i.test(`${name} ${msg}`);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Reconciles metadata against actual CacheStorage so if the OS/browser
 * evicted a PDF under storage pressure, we report the honest live state.
 */
export async function listOfflinePdfs(): Promise<{
  items: OfflinePdfMeta[];
  evictedCount: number;
}> {
  const stored = readMeta();
  if (!isCacheStorageAvailable()) {
    return { items: [], evictedCount: 0 };
  }
  try {
    const cache = await window.caches.open(PDF_CACHE_NAME);
    const verified: OfflinePdfMeta[] = [];
    let evictedCount = 0;

    for (const entry of stored) {
      const key = normalizePdfPath(entry.url);
      const hit = (await cache.match(key)) || (await cache.match(entry.url));
      if (hit) {
        verified.push(entry);
      } else {
        evictedCount += 1;
      }
    }

    if (evictedCount > 0) {
      // Do not re-emit refresh event during read reconciliation so callers preserve evictedCount
      writeMeta(verified, false);
    }

    return {
      items: verified.sort((a, b) => b.lastAccessedAt - a.lastAccessedAt),
      evictedCount,
    };
  } catch {
    return { items: stored, evictedCount: 0 };
  }
}

export async function isPdfCachedOffline(url: string): Promise<boolean> {
  if (!url || !isCacheStorageAvailable()) return false;
  try {
    const cache = await window.caches.open(PDF_CACHE_NAME);
    const key = normalizePdfPath(url);
    const hit = (await cache.match(key)) || (await cache.match(url));
    return Boolean(hit);
  } catch {
    return false;
  }
}

/**
 * Updates LRU access timestamp for PDFs that are verified present in CacheStorage,
 * avoiding false eviction notices when no Service Worker cached the response.
 */
export async function touchOfflinePdfAccess(
  url: string,
  title?: string,
  sizeBytes?: number
): Promise<void> {
  const cached = await isPdfCachedOffline(url);
  if (!cached) return;

  const key = normalizePdfPath(url);
  const existing = readMeta();
  const idx = existing.findIndex((item) => normalizePdfPath(item.url) === key);
  const now = Date.now();

  if (idx >= 0) {
    existing[idx] = {
      ...existing[idx],
      title: title || existing[idx].title,
      sizeBytes: sizeBytes && sizeBytes > 0 ? sizeBytes : existing[idx].sizeBytes,
      lastAccessedAt: now,
    };
    writeMeta(existing, false);
  } else if (title && sizeBytes && sizeBytes > 0) {
    const next: OfflinePdfMeta[] = [
      { url: key, title, sizeBytes, savedAt: now, lastAccessedAt: now },
      ...existing,
    ];
    // If trimming metadata, also delete excess backing blobs from CacheStorage
    if (next.length > MAX_CACHED_PDFS && isCacheStorageAvailable()) {
      const overflow = next.slice(MAX_CACHED_PDFS);
      try {
        const cache = await window.caches.open(PDF_CACHE_NAME);
        await Promise.all(overflow.map((o) => cache.delete(normalizePdfPath(o.url))));
      } catch {
        // Ignore cleanup failure
      }
    }
    writeMeta(next.slice(0, MAX_CACHED_PDFS), false);
  }
}

async function evictOldestEntries(
  cache: Cache,
  currentList: OfflinePdfMeta[],
  bytesNeeded: number,
  excludeKey: string
): Promise<{ remaining: OfflinePdfMeta[]; evictedTitles: string[] }> {
  const withoutTarget = currentList.filter((item) => normalizePdfPath(item.url) !== excludeKey);
  const candidates = [...withoutTarget].sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);

  const evictedKeys = new Set<string>();
  const evictedTitles: string[] = [];
  let totalBytes = withoutTarget.reduce((acc, item) => acc + (item.sizeBytes || 0), 0);
  let count = withoutTarget.length;

  for (const cand of candidates) {
    const overCount = count >= MAX_CACHED_PDFS;
    const overBudget = totalBytes + bytesNeeded > MAX_SOFT_BYTES;
    if (!overCount && !overBudget) break;

    const k = normalizePdfPath(cand.url);
    try {
      await cache.delete(k);
      await cache.delete(cand.url);
    } catch {
      // Ignore individual delete failure
    }
    evictedKeys.add(k);
    evictedTitles.push(cand.title);
    totalBytes = Math.max(0, totalBytes - (cand.sizeBytes || 0));
    count = Math.max(0, count - 1);
  }

  return {
    remaining: withoutTarget.filter((item) => !evictedKeys.has(normalizePdfPath(item.url))),
    evictedTitles,
  };
}

export async function savePdfOffline(url: string, title: string): Promise<SaveOfflineResult> {
  if (!isCacheStorageAvailable()) {
    return {
      ok: false,
      reason: 'unsupported',
      message: 'Offline storage is not supported in this browser or private window.',
    };
  }

  const key = normalizePdfPath(url);
  let response: Response;
  let sizeBytes = 0;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 30_000);
    try {
      response = await fetch(key, { credentials: 'same-origin', signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.includes('pdf') && !contentType.includes('octet-stream')) {
      throw new Error(`Unexpected response type: ${contentType}`);
    }
    const headerLen = Number(response.headers.get('content-length') || '0');
    if (headerLen > 0) {
      sizeBytes = headerLen;
    } else {
      const buf = await response.clone().arrayBuffer();
      sizeBytes = buf.byteLength;
    }
  } catch {
    return {
      ok: false,
      reason: 'network',
      message: 'Could not download this PDF right now. Check your internet connection and retry.',
    };
  }

  let latestRemaining: OfflinePdfMeta[] | null = null;
  try {
    const cache = await window.caches.open(PDF_CACHE_NAME);
    const existing = readMeta();
    const { remaining, evictedTitles } = await evictOldestEntries(cache, existing, sizeBytes, key);
    latestRemaining = remaining;

    try {
      await cache.put(key, response.clone());
    } catch (putErr) {
      if (!isQuotaError(putErr)) throw putErr;
      // Quota hit on device: evict 2 oldest entries and retry once gracefully
      const byOldest = [...remaining].sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);
      const freed: string[] = [];
      for (const old of byOldest.slice(0, 2)) {
        const oldKey = normalizePdfPath(old.url);
        await cache.delete(oldKey);
        freed.push(oldKey);
        evictedTitles.push(old.title);
      }
      const afterFreed = remaining.filter((item) => !freed.includes(normalizePdfPath(item.url)));
      latestRemaining = afterFreed;
      try {
        await cache.put(key, response.clone());
      } catch {
        writeMeta(afterFreed);
        return {
          ok: false,
          reason: 'quota',
          message:
            'Device storage is full. Remove older saved PDFs from Offline Library to free space.',
        };
      }
      const now = Date.now();
      const meta: OfflinePdfMeta = { url: key, title, sizeBytes, savedAt: now, lastAccessedAt: now };
      writeMeta([meta, ...afterFreed.filter((i) => normalizePdfPath(i.url) !== key)]);
      return { ok: true, meta, evictedTitles };
    }

    const now = Date.now();
    const meta: OfflinePdfMeta = { url: key, title, sizeBytes, savedAt: now, lastAccessedAt: now };
    writeMeta([meta, ...remaining.filter((i) => normalizePdfPath(i.url) !== key)]);
    return { ok: true, meta, evictedTitles };
  } catch (err) {
    if (latestRemaining) {
      writeMeta(latestRemaining);
    }
    if (isQuotaError(err)) {
      return {
        ok: false,
        reason: 'quota',
        message: 'Device storage is full. Clear some saved PDFs in Offline Library first.',
      };
    }
    return {
      ok: false,
      reason: 'network',
      message: 'Unable to save this PDF offline right now.',
    };
  }
}

export async function removePdfOffline(url: string): Promise<OfflinePdfMeta | null> {
  const key = normalizePdfPath(url);
  const existing = readMeta();
  const removed = existing.find((i) => normalizePdfPath(i.url) === key) ?? null;

  if (isCacheStorageAvailable()) {
    try {
      const cache = await window.caches.open(PDF_CACHE_NAME);
      await cache.delete(key);
      await cache.delete(url);
    } catch {
      // Ignore cache delete errors
    }
  }

  writeMeta(existing.filter((i) => normalizePdfPath(i.url) !== key));
  return removed;
}

export async function clearAllOfflinePdfs(): Promise<void> {
  if (isCacheStorageAvailable()) {
    try {
      await window.caches.delete(PDF_CACHE_NAME);
    } catch {
      // Ignore
    }
  }
  writeMeta([]);
}

export async function computeStorageSummary(items: OfflinePdfMeta[]): Promise<StorageSummary> {
  const savedBytes = items.reduce((sum, item) => sum + (item.sizeBytes || 0), 0);
  let quotaBytes: number | null = null;
  let usageBytes: number | null = null;

  if (
    typeof navigator !== 'undefined' &&
    navigator.storage &&
    typeof navigator.storage.estimate === 'function'
  ) {
    try {
      const est = await navigator.storage.estimate();
      quotaBytes = typeof est.quota === 'number' ? est.quota : null;
      usageBytes = typeof est.usage === 'number' ? est.usage : null;
    } catch {
      // Ignore estimate failures
    }
  }

  return {
    savedCount: items.length,
    savedBytes,
    quotaBytes,
    usageBytes,
    supported: isCacheStorageAvailable(),
  };
}

export async function getStorageSummary(): Promise<StorageSummary> {
  const { items } = await listOfflinePdfs();
  return computeStorageSummary(items);
}
