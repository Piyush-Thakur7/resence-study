export type AnalyticsEventType =
  | 'visit'
  | 'login'
  | 'guest_enter'
  | 'page_view'
  | 'subject_open'
  | 'tab_switch'
  | 'pdf_open'
  | 'pdf_download'
  | 'video_play'
  | 'mock_submit'
  | 'flashcard_review'
  | 'search';

export interface AnalyticsActor {
  uid: string;
  userName: string;
  userEmail: string;
  isGuest: boolean;
  degree?: string;
  semester?: number;
}

export interface AnalyticsEventDetails {
  label: string;
  subjectCode?: string;
  degree?: string;
  semester?: number;
  path?: string;
  countAsClick?: boolean;
}

type DeviceType = 'mobile' | 'tablet' | 'desktop';

interface StoredSessionMeta {
  sessionId: string;
  guestUid: string;
  startedAt: string;
  entryPath: string;
  pageViews: number;
  clicks: number;
}

const SESSION_KEY = 'rs_analytics_session_v1';

let actorState: AnalyticsActor = {
  uid: 'guest',
  userName: 'Guest Visitor',
  userEmail: '',
  isGuest: true,
  degree: '',
  semester: 0,
};

function randomId(len = 12): string {
  try {
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(36).padStart(2, '0'))
      .join('')
      .slice(0, len);
  } catch {
    return Math.random().toString(36).slice(2, 2 + len).padEnd(len, '0');
  }
}

function getDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod|Opera Mini|IEMobile/i.test(ua)) return 'mobile';
  const w = window.innerWidth || 1024;
  if (w <= 768) return 'mobile';
  if (w <= 1024) return 'tablet';
  return 'desktop';
}

function getSessionMeta(): StoredSessionMeta {
  const now = new Date().toISOString();
  const day = now.slice(0, 10);
  const currentPath =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search}`.slice(0, 200) || '/'
      : '/';

  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredSessionMeta;
      if (parsed && typeof parsed.sessionId === 'string' && parsed.sessionId.startsWith(day)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage restriction
  }

  const fresh: StoredSessionMeta = {
    sessionId: `${day}_${randomId(14)}`.slice(0, 64),
    guestUid: `guest_${randomId(10)}`,
    startedAt: now,
    entryPath: currentPath,
    pageViews: 0,
    clicks: 0,
  };
  saveSessionMeta(fresh);
  return fresh;
}

function saveSessionMeta(meta: StoredSessionMeta): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage restriction
  }
}

function scheduleIdle(task: () => void): void {
  if (typeof window === 'undefined') return;
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void })
    .requestIdleCallback;
  if (typeof ric === 'function') {
    ric(task, { timeout: 2500 });
  } else {
    window.setTimeout(task, 800);
  }
}

export function setAnalyticsActor(actor: Partial<AnalyticsActor>): void {
  actorState = {
    uid: (actor.uid ?? actorState.uid).slice(0, 128) || 'guest',
    userName: (actor.userName ?? actorState.userName).trim().slice(0, 80) || 'Guest Visitor',
    userEmail: (actor.userEmail ?? actorState.userEmail).trim().slice(0, 254),
    isGuest: actor.isGuest ?? actorState.isGuest,
    degree: (actor.degree ?? actorState.degree ?? '').slice(0, 10),
    semester:
      typeof actor.semester === 'number'
        ? Math.min(8, Math.max(0, Math.floor(actor.semester)))
        : actorState.semester ?? 0,
  };
}

async function flushAnalyticsWrite(
  eventType: AnalyticsEventType,
  details: AnalyticsEventDetails,
  sessionSnapshot: StoredSessionMeta,
  actorSnapshot: AnalyticsActor
): Promise<void> {
  try {
    const [{ getFirestoreDb, isFirebaseConfigured }, { addDoc, collection, doc, setDoc }] =
      await Promise.all([import('./firebase'), import('firebase/firestore')]);
    if (!isFirebaseConfigured) return;
    const db = await getFirestoreDb();
    if (!db) return;

    const now = new Date().toISOString();
    const device = getDeviceType();
    const uid = (actorSnapshot.isGuest ? sessionSnapshot.guestUid : actorSnapshot.uid).slice(0, 128);
    const userName = (actorSnapshot.userName || 'Guest Visitor').slice(0, 80);
    const userEmail = (actorSnapshot.userEmail || '').slice(0, 254);
    const degree = (details.degree ?? actorSnapshot.degree ?? '').slice(0, 10);
    const normalizedDegree = degree === 'bca' || degree === 'bba' ? degree : '';
    const semester = Math.min(
      8,
      Math.max(0, Math.floor(details.semester ?? actorSnapshot.semester ?? 0))
    );
    const path = (
      details.path ??
      (typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '/')
    ).slice(0, 200) || '/';
    const referrer = (typeof document !== 'undefined' ? document.referrer || '' : '').slice(0, 300);
    const site = (
      typeof window !== 'undefined' && window.location.hostname
        ? window.location.hostname
        : 'study.resence.in'
    )
      .toLowerCase()
      .slice(0, 80);

    await Promise.all([
      setDoc(doc(db, 'analytics_sessions', sessionSnapshot.sessionId), {
        sessionId: sessionSnapshot.sessionId,
        site,
        uid,
        userName,
        userEmail,
        isGuest: actorSnapshot.isGuest,
        degree: normalizedDegree,
        semester,
        device,
        referrer,
        entryPath: sessionSnapshot.entryPath,
        lastPath: path,
        pageViews: Math.min(10000, sessionSnapshot.pageViews),
        clicks: Math.min(10000, sessionSnapshot.clicks),
        startedAt: sessionSnapshot.startedAt,
        lastActiveAt: now,
      }),
      addDoc(collection(db, 'analytics_events'), {
        sessionId: sessionSnapshot.sessionId,
        site,
        eventType,
        label: (details.label || eventType).slice(0, 160),
        subjectCode: (details.subjectCode || '').slice(0, 40),
        degree: normalizedDegree,
        semester,
        path,
        uid,
        userName,
        userEmail,
        isGuest: actorSnapshot.isGuest,
        device,
        createdAt: now,
      }),
    ]);
  } catch {
    // Analytics must never interrupt UX or spam console
  }
}

export function trackEvent(
  eventType: AnalyticsEventType,
  details: AnalyticsEventDetails
): void {
  if (typeof window !== 'undefined') {
    const h = window.location.hostname;
    if ((h === 'localhost' || h === '127.0.0.1') && !window.location.search.includes('trackLocal=1')) {
      return;
    }
  }
  const meta = getSessionMeta();
  const isPageView = eventType === 'visit' || eventType === 'page_view' || eventType === 'subject_open';
  const isClick = details.countAsClick ?? !isPageView;
  const updated: StoredSessionMeta = {
    ...meta,
    pageViews: Math.min(10000, meta.pageViews + (isPageView ? 1 : 0)),
    clicks: Math.min(10000, meta.clicks + (isClick ? 1 : 0)),
  };
  saveSessionMeta(updated);

  const actorSnapshot = { ...actorState };
  scheduleIdle(() => {
    void flushAnalyticsWrite(eventType, details, updated, actorSnapshot);
  });
}

let visitTracked = false;

export function trackVisit(path?: string): void {
  if (visitTracked) return;
  visitTracked = true;
  trackEvent('visit', {
    label: 'Portal Visit',
    path,
    countAsClick: false,
  });
}
