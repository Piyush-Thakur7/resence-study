import { Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  CheckSquare,
  Clock,
  Download,
  FileArchive,
  FileText,
  Info,
  Layers,
  LayoutGrid,
  LogOut,
  Moon,
  PlayCircle,
  Search,
  Sun,
  User as UserIcon,
  WifiOff,
  X,
} from 'lucide-react';
import { ChunkErrorBoundary, lazyWithRetry } from './components/ChunkErrorBoundary';
import {
  clearRecentSearches,
  getRecentSearches,
  restoreRecentSearches,
  saveRecentSearch,
  searchSubjects,
} from './lib/subjectSearch';
import { useDebouncedValue } from './lib/useDebouncedValue';
import { EmptyState } from './components/EmptyState';
import { HubSkeleton, SubjectGridSkeleton, WorkspaceSkeleton } from './components/Skeletons';
import { useToast } from './components/ToastProvider';
import {
  scheduleProgressCloudPush,
  stopProgressCloudSync,
  syncProgressOnSignIn,
} from './lib/progressSync';
import {
  HONOURS_TRACK_LABELS,
  SEMESTERS as BCA_SEMESTERS,
  SPECIALIZATION_LABELS as BCA_SPEC_LABELS,
  SUBJECTS as BCA_SUBJECTS,
  type HonoursTrackKey,
  type SpecializationKey,
  type SubjectItem,
} from './data/syllabus';
import {
  BBA_SEMESTERS,
  BBA_SPECIALIZATION_LABELS,
  BBA_SUBJECTS,
} from './data/bbaSyllabus';
import type { TabKey } from './components/SubjectWorkspace';
import type { AboutSubTab } from './components/AboutHub';

const preloadSubjectWorkspace = () => {
  void import('./components/SubjectWorkspace');
};

const SubjectWorkspace = lazyWithRetry(() =>
  import('./components/SubjectWorkspace').then((m) => ({ default: m.SubjectWorkspace }))
);
const AptitudeHub = lazyWithRetry(() =>
  import('./components/AptitudeHub').then((m) => ({ default: m.AptitudeHub }))
);
const PyqHub = lazyWithRetry(() => import('./components/PyqHub').then((m) => ({ default: m.PyqHub })));
const AboutHub = lazyWithRetry(() => import('./components/AboutHub').then((m) => ({ default: m.AboutHub })));
const FlashcardsHub = lazyWithRetry(() =>
  import('./components/FlashcardsHub').then((m) => ({ default: m.FlashcardsHub }))
);
import { SidebarProgressCard, UpdatesPopover } from './components/DashboardWidgets';
import { getExamFormat, getObjectiveMcqCount, type ExamFormat } from './lib/examFormat';
import { hasSubjectFlashcards, hasSubjectVideos } from './lib/subjectBadges';
import { setAnalyticsActor, trackEvent, trackVisit } from './lib/analytics';
import { LoginGate, ProfileSetup } from './components/AuthOnboarding';
import { ResenceLogo } from './components/ResenceLogo';
import { StudentAvatar } from './components/StudentAvatar';
import { AvatarPicker } from './components/AvatarPicker';
import { getLocalAvatarId, saveLocalAvatarId } from './data/avatars';
import { applyTheme, getInitialTheme, type ThemeMode } from './lib/theme';
import {
  getBookmarkedSubjectIds,
  getRecentSubjects,
  getStudyStats,
  recordRecentSubject,
} from './lib/studyProgress';
import { getSubjectVisual } from './lib/subjectVisuals';
import {
  checkAccountAccessStatus,
  getUserProfile,
  isFirebaseConfigured,
  signOutUser,
  subscribeToAuth,
  touchUserLogin,
  type DegreeKey,
  type UserProfile,
} from './lib/firebase';

export type AppView = 'home' | 'aptitude' | 'pyqs' | 'flashcards' | 'about';

interface RouteState {
  degree: DegreeKey;
  sem: number;
  subjectId: string | null;
  tab: TabKey;
  spec: SpecializationKey;
  track: HonoursTrackKey;
  view: AppView;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const VALID_TABS: TabKey[] = ['videos', 'notes', 'papers', 'guide', 'flashcards', 'mock', 'mcq', 'programs'];
const VALID_SPECS: SpecializationKey[] = ['group-a', 'group-b', 'group-c'];
const VALID_TRACKS: HonoursTrackKey[] = ['honours', 'honours-research'];

type FormatFilter = 'all' | 'theory-75' | 'objective-mcq' | 'saved';

const SEARCH_PAGE_SIZE = 12;

function defaultTabForSubject(sub: SubjectItem): TabKey {
  return getExamFormat(sub) === 'objective-mcq' && getObjectiveMcqCount(sub.id) > 0
    ? 'mock'
    : 'notes';
}

function getTimeGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good Morning';
  if (hr < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function parseRouteFromLocation(): RouteState {
  const path = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);

  let degree: DegreeKey = 'bca';
  let sem = 3;
  let subjectId: string | null = null;

  const parts = path.split('/').filter(Boolean);
  if ((parts[0] === 'bca' || parts[0] === 'bba') && parts[1] === 'sem' && parts[2]) {
    degree = parts[0];
    const parsedSem = Number(parts[2]);
    if (parsedSem >= 1 && parsedSem <= 8) sem = parsedSem;
    if (parts[3]) subjectId = parts[3];
  } else if (parts[0] === 'sem' && parts[1]) {
    const parsedSem = Number(parts[1]);
    if (parsedSem >= 1 && parsedSem <= 8) sem = parsedSem;
    if (parts[2]) subjectId = parts[2];
  }

  const rawTab = params.get('tab') as TabKey | null;
  const tab: TabKey = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'videos';

  const rawSpec = params.get('spec') as SpecializationKey | null;
  const spec: SpecializationKey =
    rawSpec && VALID_SPECS.includes(rawSpec) ? rawSpec : 'group-a';

  const rawTrack = params.get('track') as HonoursTrackKey | null;
  const track: HonoursTrackKey =
    rawTrack && VALID_TRACKS.includes(rawTrack) ? rawTrack : 'honours';

  const rawView = params.get('view');
  let view: AppView = 'home';
  if (rawView === 'aptitude' || rawView === 'pyqs' || rawView === 'flashcards' || rawView === 'about') {
    view = rawView;
  }

  return { degree, sem, subjectId, tab, spec, track, view };
}

function buildUrl(next: RouteState): string {
  const params = new URLSearchParams();
  if (next.spec !== 'group-a') params.set('spec', next.spec);
  if (next.track !== 'honours') params.set('track', next.track);
  if (next.view !== 'home') params.set('view', next.view);
  if (next.subjectId && next.tab !== 'videos') params.set('tab', next.tab);

  const base = next.subjectId
    ? `/${next.degree}/sem/${next.sem}/${next.subjectId}`
    : `/${next.degree}/sem/${next.sem}`;
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function App() {
  const { showToast } = useToast();
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );
  const [searchPageLimit, setSearchPageLimit] = useState<number>(SEARCH_PAGE_SIZE);
  const [authReady, setAuthReady] = useState(() => {
    if (!isFirebaseConfigured || typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem('resence_has_session') !== '1';
    } catch {
      return true;
    }
  });
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [localAvatarId, setLocalAvatarId] = useState<string>(() => getLocalAvatarId());
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const loginTrackedRef = useRef<string | null>(null);

  const initial = useMemo(() => parseRouteFromLocation(), []);
  const [degree, setDegree] = useState<DegreeKey>(initial.degree);
  const [selectedSem, setSelectedSem] = useState<number>(initial.sem);
  const [selectedSpec, setSelectedSpec] = useState<SpecializationKey>(initial.spec);
  const [honoursTrack, setHonoursTrack] = useState<HonoursTrackKey>(initial.track);
  const [activeView, setActiveView] = useState<AppView>(initial.view);
  const [aboutTab, setAboutTab] = useState<AboutSubTab>('overview');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(initial.subjectId);
  const [activeTab, setActiveTab] = useState<TabKey>(initial.tab);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 180);
  const deferredQuery = useDeferredValue(debouncedQuery);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => getRecentSearches());
  const [searchFocused, setSearchFocused] = useState(false);
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [progressTick, setProgressTick] = useState(0);

  // Sync live study telemetry updates from Workspace / Flashcards / Mocks / PdfCanvasViewer
  // and debounce cloud progress push for signed-in users (skipping events from remote sync)
  useEffect(() => {
    const onTelemetry = (ev: Event) => {
      setProgressTick((t) => t + 1);
      const source = (ev as CustomEvent<{ source?: string }>).detail?.source;
      if (user?.uid && source !== 'sync') {
        scheduleProgressCloudPush(user.uid);
      }
    };
    window.addEventListener('resence-progress-updated', onTelemetry);
    return () => window.removeEventListener('resence-progress-updated', onTelemetry);
  }, [user?.uid]);

  // Monitor browser online/offline transitions cleanly for slow/airplane-mode awareness
  useEffect(() => {
    const onOnline = () => {
      setIsOffline(false);
      showToast({
        title: 'Back online',
        description: 'Live sync and full study catalog restored.',
        tone: 'success',
      });
      if (user?.uid) {
        void syncProgressOnSignIn(user.uid);
      }
    };
    const onOffline = () => {
      setIsOffline(true);
      showToast({
        title: 'Offline mode active',
        description: 'Saved offline PDFs and local progress remain available.',
        tone: 'warning',
      });
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [showToast, user?.uid]);

  // Notify cleanly when a newer PWA Service Worker version is ready
  useEffect(() => {
    const onSwUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<{ apply?: () => void }>).detail;
      if (!detail?.apply) return;
      showToast({
        title: 'App update ready',
        description: 'Refresh to load the latest notes and improvements.',
        tone: 'info',
        durationMs: 0,
        action: {
          label: 'Refresh',
          onClick: () => detail.apply?.(),
        },
      });
    };
    window.addEventListener('resence-sw-update', onSwUpdate);
    return () => window.removeEventListener('resence-sw-update', onSwUpdate);
  }, [showToast]);

  // Sync theme to DOM
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Capture PWA Install Prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Track initial portal visit cleanly on idle after first paint,
  // and warm the lightweight AboutHub chunk so the Offline Library opens even in airplane mode
  useEffect(() => {
    trackVisit();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const warm = () => {
      void import('./components/AboutHub').catch(() => {});
    };
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    if (typeof ric === 'function') {
      const id = ric(warm, { timeout: 2500 });
      return () => {
        const cancelRic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
        cancelRic?.(id);
      };
    }
    const t = window.setTimeout(warm, 1200);
    return () => window.clearTimeout(t);
  }, []);

  // Firebase Auth listener with failsafe timeouts so slow/blocked networks never stall startup
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    let settled = false;
    const authTimer = window.setTimeout(() => {
      if (!settled) setAuthReady(true);
    }, 2000);

    const unsub = subscribeToAuth(async (u) => {
      settled = true;
      window.clearTimeout(authTimer);
      setUser(u);
      setAuthReady(true);
      if (u) {
        setAuthNotice(null);
        const access = await checkAccountAccessStatus(u);
        if (!access.ok) {
          setAuthNotice(access.message);
          try {
            window.localStorage.removeItem('resence_has_session');
          } catch {
            // Ignore
          }
          setUser(null);
          setProfile(null);
          await signOutUser();
          return;
        }
        try {
          window.localStorage.setItem('resence_has_session', '1');
        } catch {
          // Ignore storage restriction
        }
        setGuestMode(false);
        setProfileLoading(true);
        const fallbackName = u.displayName || u.email || 'Student';
        setAnalyticsActor({
          uid: u.uid,
          userName: fallbackName,
          userEmail: u.email || '',
          isGuest: false,
        });
        void touchUserLogin(u);
        void syncProgressOnSignIn(u.uid);
        let loadedProfile: UserProfile | null = null;
        try {
          const p = await Promise.race<UserProfile | null>([
            getUserProfile(u.uid),
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 4000)),
          ]);
          loadedProfile = p;
          setProfile(p);
          if (p) {
            setAnalyticsActor({
              uid: u.uid,
              userName: p.displayName || fallbackName,
              userEmail: p.email || u.email || '',
              isGuest: false,
              degree: p.degree,
              semester: p.semester,
            });
            const pSpec =
              p.degree === 'bca' && VALID_SPECS.includes(p.specialization as SpecializationKey)
                ? (p.specialization as SpecializationKey)
                : 'group-a';
            const pTrack = VALID_TRACKS.includes(p.honoursTrack as HonoursTrackKey)
              ? (p.honoursTrack as HonoursTrackKey)
              : 'honours';
            setDegree(p.degree);
            setSelectedSem(p.semester);
            setSelectedSpec(pSpec);
            setHonoursTrack(pTrack);
            const loc = parseRouteFromLocation();
            if (!loc.subjectId && loc.view === 'home') {
              const targetUrl = buildUrl({
                degree: p.degree,
                sem: p.semester,
                subjectId: null,
                tab: 'videos',
                spec: pSpec,
                track: pTrack,
                view: loc.view,
              });
              window.history.replaceState(null, '', targetUrl);
            }
          }
          if (loginTrackedRef.current !== u.uid) {
            loginTrackedRef.current = u.uid;
            trackEvent('login', {
              label: loadedProfile?.displayName || fallbackName,
              degree: loadedProfile?.degree,
              semester: loadedProfile?.semester,
              countAsClick: false,
            });
          }
        } catch {
          setProfile(null);
        } finally {
          setProfileLoading(false);
        }
      } else {
        loginTrackedRef.current = null;
        stopProgressCloudSync();
        try {
          window.localStorage.removeItem('resence_has_session');
        } catch {
          // Ignore storage restriction
        }
        setAnalyticsActor({
          uid: 'guest',
          userName: 'Guest Visitor',
          userEmail: '',
          isGuest: true,
          degree: '',
          semester: 0,
        });
        setProfile(null);
      }
    });
    return () => {
      settled = true;
      window.clearTimeout(authTimer);
      unsub();
    };
  }, []);

  // Keep URL synced for browser Back/Forward
  useEffect(() => {
    const onPopState = () => {
      const r = parseRouteFromLocation();
      setDegree(r.degree);
      setSelectedSem(r.sem);
      setSelectedSubjectId(r.subjectId);
      setActiveTab(r.tab);
      setSelectedSpec(r.spec);
      setHonoursTrack(r.track);
      setActiveView(r.view);
      setQuery('');
      setProgressTick((t) => t + 1);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (patch: Partial<RouteState>, replace = false) => {
      const next: RouteState = {
        degree: patch.degree ?? degree,
        sem: patch.sem ?? selectedSem,
        subjectId: patch.subjectId !== undefined ? patch.subjectId : selectedSubjectId,
        tab: patch.tab ?? activeTab,
        spec: patch.spec ?? selectedSpec,
        track: patch.track ?? honoursTrack,
        view: patch.view ?? activeView,
      };
      setDegree(next.degree);
      setSelectedSem(next.sem);
      setSelectedSubjectId(next.subjectId);
      setActiveTab(next.tab);
      setSelectedSpec(next.spec);
      setHonoursTrack(next.track);
      setActiveView(next.view);

      if (next.subjectId) {
        const subObj =
          (next.degree === 'bba' ? BBA_SUBJECTS : BCA_SUBJECTS).find(
            (s) => s.id === next.subjectId
          ) ??
          BCA_SUBJECTS.find((s) => s.id === next.subjectId) ??
          BBA_SUBJECTS.find((s) => s.id === next.subjectId);
        if (subObj) {
          recordRecentSubject({
            id: subObj.id,
            degree: next.degree,
            sem: subObj.semester,
            code: subObj.code,
            title: subObj.title,
          });
        }
      }
      setProgressTick((t) => t + 1);

      const url = buildUrl(next);
      if (patch.subjectId) {
        const subObj =
          (next.degree === 'bba' ? BBA_SUBJECTS : BCA_SUBJECTS).find(
            (s) => s.id === patch.subjectId
          ) ??
          BCA_SUBJECTS.find((s) => s.id === patch.subjectId) ??
          BBA_SUBJECTS.find((s) => s.id === patch.subjectId);
        if (subObj) {
          trackEvent('subject_open', {
            label: `${subObj.code} · ${subObj.title}`,
            subjectCode: subObj.code,
            degree: next.degree,
            semester: subObj.semester,
            path: url,
          });
        }
      } else if (patch.view && patch.view !== 'home') {
        trackEvent('page_view', {
          label: `Hub: ${patch.view}`,
          degree: next.degree,
          semester: next.sem,
          path: url,
        });
      }

      if (url !== `${window.location.pathname}${window.location.search}`) {
        if (replace) window.history.replaceState(null, '', url);
        else window.history.pushState(null, '', url);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [degree, selectedSem, selectedSubjectId, activeTab, selectedSpec, honoursTrack, activeView]
  );

  const activeSemesters = degree === 'bba' ? BBA_SEMESTERS : BCA_SEMESTERS;
  const activeSubjectsList = degree === 'bba' ? BBA_SUBJECTS : BCA_SUBJECTS;

  const selectedSubject = useMemo(
    () =>
      activeSubjectsList.find((s) => s.id === selectedSubjectId) ??
      BCA_SUBJECTS.find((s) => s.id === selectedSubjectId) ??
      BBA_SUBJECTS.find((s) => s.id === selectedSubjectId) ??
      null,
    [activeSubjectsList, selectedSubjectId]
  );

  const semMeta = useMemo(
    () => activeSemesters.find((s) => s.sem === selectedSem) ?? activeSemesters[0],
    [activeSemesters, selectedSem]
  );

  const effectiveSpec: SpecializationKey = useMemo(() => {
    if (!semMeta.hasSpecializations || !semMeta.availableSpecs) return selectedSpec;
    return semMeta.availableSpecs.includes(selectedSpec)
      ? selectedSpec
      : semMeta.availableSpecs[0];
  }, [semMeta, selectedSpec]);

  const semesterSubjects = useMemo(() => {
    return activeSubjectsList.filter((s) => {
      if (s.semester !== selectedSem) return false;
      if (semMeta.hasHonoursTrack && s.honoursTrack && s.honoursTrack !== 'both') {
        if (s.honoursTrack !== honoursTrack) return false;
      }
      if (degree === 'bca' && s.category === 'specialization' && s.specialization !== effectiveSpec) {
        return false;
      }
      return true;
    });
  }, [activeSubjectsList, selectedSem, semMeta, honoursTrack, degree, effectiveSpec]);

  // Signed-in students with a configured profile search strictly within their own semester & track;
  // guests without a profile can search across the full degree catalog.
  const searchPool = profile ? semesterSubjects : activeSubjectsList;

  const searchMatches = useMemo(() => {
    return searchSubjects(searchPool, deferredQuery);
  }, [deferredQuery, searchPool]);

  const searchResults = useMemo(() => searchMatches.map((m) => m.subject), [searchMatches]);
  const paginatedSearchResults = useMemo(
    () => searchResults.slice(0, searchPageLimit),
    [searchResults, searchPageLimit]
  );

  const otherDegree: DegreeKey = degree === 'bca' ? 'bba' : 'bca';
  const otherDegreeMatches = useMemo(() => {
    if (profile || !deferredQuery.trim() || searchResults.length > 0) return [];
    const list = otherDegree === 'bba' ? BBA_SUBJECTS : BCA_SUBJECTS;
    return searchSubjects(list, deferredQuery).map((m) => m.subject);
  }, [profile, deferredQuery, searchResults.length, otherDegree]);

  const searchSuggestionChips = useMemo(() => {
    if (profile && semesterSubjects.length > 0) {
      return semesterSubjects.slice(0, 5).map((s) => s.code);
    }
    return ['DBMS', 'BCA3002T', 'OS', 'SE', 'CN', 'EVS'];
  }, [profile, semesterSubjects]);

  const mainSubjects = semesterSubjects.filter((s) => s.category !== 'elective-or');
  const orSubjects = semesterSubjects.filter((s) => s.category === 'elective-or');

  const studyStats = useMemo(() => {
    void progressTick;
    return getStudyStats();
  }, [progressTick]);

  const recentSubjects = useMemo(() => {
    void progressTick;
    return getRecentSubjects();
  }, [progressTick]);

  const bookmarkedIds = useMemo(() => {
    void progressTick;
    return new Set(getBookmarkedSubjectIds());
  }, [progressTick]);

  const openExamPatternGuide = useCallback(() => {
    setAboutTab('exam-pattern');
    setQuery('');
    setSearchOpen(false);
    navigate({ view: 'about', subjectId: null });
  }, [navigate]);

  if (!authReady || profileLoading) {
    return (
      <div className="rs-boot-overlay" role="status" aria-live="polite" aria-label="Restoring session">
        <div className="rs-boot-inner">
          <div className="rs-boot-label">Resence Study</div>
          <div className="rs-boot-track" />
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return (
      <LoginGate
        externalNotice={authNotice}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onOpenPrivacy={() => {
          setGuestMode(true);
          setAboutTab('privacy');
          navigate({ view: 'about', subjectId: null });
        }}
        onGuestContinue={() => {
          setGuestMode(true);
          setAnalyticsActor({
            isGuest: true,
            userName: 'Guest Visitor',
            userEmail: '',
          });
          trackEvent('guest_enter', { label: 'Guest Portal Entry' });
        }}
      />
    );
  }

  if (user && (!profile || editingProfile)) {
    return (
      <ProfileSetup
        user={user}
        existingProfile={profile}
        onSaved={(saved) => {
          setProfile(saved);
          setEditingProfile(false);
          navigate({
            degree: saved.degree,
            sem: saved.semester,
            subjectId: null,
            view: 'home',
            spec:
              saved.degree === 'bca' && VALID_SPECS.includes(saved.specialization as SpecializationKey)
                ? (saved.specialization as SpecializationKey)
                : 'group-a',
            track: VALID_TRACKS.includes(saved.honoursTrack as HonoursTrackKey)
              ? (saved.honoursTrack as HonoursTrackKey)
              : 'honours',
          });
        }}
        onCancel={profile ? () => setEditingProfile(false) : undefined}
      />
    );
  }

  const firstName = (profile?.displayName || user?.displayName || 'Student').split(' ')[0];
  const greeting = getTimeGreeting();
  const profileSummary = profile
    ? `${profile.degree.toUpperCase()} NEP · Sem ${profile.semester}${
        profile.degree === 'bba' && profile.semester >= 5
          ? ` · ${BBA_SPECIALIZATION_LABELS[profile.specialization] || profile.specialization}`
          : profile.degree === 'bca' && profile.semester >= 3
          ? ` · ${BCA_SPEC_LABELS[profile.specialization as SpecializationKey] || profile.specialization}`
          : ''
      }`
    : '';
  const goHome = () => {
    setQuery('');
    setSearchOpen(false);
    navigate({ subjectId: null, view: 'home' });
  };
  const goView = (view: AppView) => {
    setQuery('');
    setSearchOpen(false);
    navigate({ view, subjectId: null });
  };
  const onSearchChange = (value: string) => {
    setQuery(value);
    setSearchPageLimit(SEARCH_PAGE_SIZE);
    if (selectedSubjectId || activeView !== 'home') {
      navigate({ subjectId: null, view: 'home' }, true);
    }
  };
  const openSubject = (sub: SubjectItem, overrideDegree?: DegreeKey) => {
    const currentQuery = query.trim();
    if (currentQuery.length >= 2) {
      setRecentSearches(saveRecentSearch(currentQuery));
    }
    setQuery('');
    setSearchOpen(false);
    setSearchFocused(false);
    const targetDegree = overrideDegree ?? degree;
    navigate({
      degree: targetDegree,
      sem: sub.semester,
      subjectId: sub.id,
      tab: defaultTabForSubject(sub),
      view: 'home',
    });
  };

  const lastRecent = !profile
    ? (recentSubjects[0] ?? null)
    : (recentSubjects.find((r) => r.degree === degree && r.sem === selectedSem) ?? null);
  const openRecent = () => {
    if (!lastRecent) return;
    const sub =
      BCA_SUBJECTS.find((x) => x.id === lastRecent.id) ??
      BBA_SUBJECTS.find((x) => x.id === lastRecent.id);
    navigate({
      degree: lastRecent.degree,
      sem: lastRecent.sem,
      subjectId: lastRecent.id,
      tab: sub ? defaultTabForSubject(sub) : 'notes',
      view: 'home',
    });
  };

  const isHome = activeView === 'home' && !selectedSubject;
  const flashcardsActive =
    (activeView === 'flashcards' && !selectedSubject) ||
    (Boolean(selectedSubject) && activeTab === 'flashcards');

  const formatCounts = {
    all: semesterSubjects.length,
    'theory-75': semesterSubjects.filter((x) => getExamFormat(x) === 'theory-75').length,
    'objective-mcq': semesterSubjects.filter((x) => getExamFormat(x) === 'objective-mcq').length,
    saved: semesterSubjects.filter((x) => bookmarkedIds.has(x.id)).length,
  };
  const effectiveFilter: FormatFilter =
    formatFilter !== 'all' && formatFilter !== 'saved' && formatCounts[formatFilter] === 0
      ? 'all'
      : formatFilter;
  const passesFilter = (x: SubjectItem) =>
    effectiveFilter === 'all'
      ? true
      : effectiveFilter === 'saved'
      ? bookmarkedIds.has(x.id)
      : getExamFormat(x) === effectiveFilter;
  const filteredMain = mainSubjects.filter(passesFilter);
  const filteredOr = orSubjects.filter(passesFilter);

  const navItems: { key: string; label: string; icon: typeof LayoutGrid; active: boolean; onClick: () => void; badge?: string }[] = [
    { key: 'home', label: 'My Subjects', icon: LayoutGrid, active: isHome && !query.trim(), onClick: goHome },
    { key: 'pyqs', label: 'Model Papers', icon: FileArchive, active: activeView === 'pyqs' && !selectedSubject, onClick: () => goView('pyqs') },
    { key: 'aptitude', label: 'Aptitude', icon: Brain, active: activeView === 'aptitude' && !selectedSubject, onClick: () => goView('aptitude'), badge: '120Q' },
    { key: 'flashcards', label: '3D Flashcards', icon: Layers, active: flashcardsActive, onClick: () => goView('flashcards') },
    { key: 'about', label: 'NEP & About', icon: Info, active: activeView === 'about' && !selectedSubject, onClick: () => { setAboutTab('overview'); goView('about'); } },
  ];

  const degreeSwitch = (
    <div className="degree-switch" role="group" aria-label="Select Degree">
      {(['bca', 'bba'] as DegreeKey[]).map((d) => (
        <button
          key={d}
          type="button"
          className={`degree-tab ${degree === d ? 'active' : ''}`}
          aria-pressed={degree === d}
          onClick={() => {
            setQuery('');
            navigate({ degree: d, subjectId: null, view: 'home' });
          }}
        >
          {d.toUpperCase()}
        </button>
      ))}
    </div>
  );

  const themeButton = (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
      title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
    >
      {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
    </button>
  );

  const activeAvatarId = profile?.avatarId || localAvatarId || '';

  const profileChip = user ? (
    <button
      type="button"
      className="profile-chip"
      onClick={() => setEditingProfile(true)}
      title="Edit profile & avatar"
      aria-label="Edit profile and avatar"
    >
      <StudentAvatar avatarId={activeAvatarId} name={firstName} size={22} />{' '}
      <span className="profile-name">{firstName}</span>
    </button>
  ) : (
    <div className="profile-chip-group">
      <button
        type="button"
        className="icon-btn"
        onClick={() => setAvatarModalOpen(true)}
        title="Choose student avatar"
        aria-label="Choose student avatar"
        style={{ padding: '2px' }}
      >
        <StudentAvatar avatarId={activeAvatarId} name="Guest" size={26} />
      </button>
      <button
        type="button"
        className="profile-chip"
        onClick={() => setGuestMode(false)}
        aria-label="Sign in"
      >
        <UserIcon size={14} /> <span className="profile-name">Sign In</span>
      </button>
    </div>
  );

  const resumePill = lastRecent ? (
    <button type="button" className="resume-pill" onClick={openRecent} title={lastRecent.title}>
      <span className="resume-label">Resume:</span> <strong>{lastRecent.code}</strong>
      <ArrowRight size={13} />
    </button>
  ) : null;

  const semRail = (
    <div className="sem-rail" role="tablist" aria-label="Semesters">
      {activeSemesters.map((sm) => (
        <button
          key={sm.sem}
          type="button"
          role="tab"
          aria-selected={selectedSem === sm.sem}
          className={`sem-rail-pill ${selectedSem === sm.sem ? 'active' : ''}`}
          onClick={() => {
            setQuery('');
            navigate({ sem: sm.sem, subjectId: null, view: 'home' });
          }}
        >
          <span className="sem-rail-title">Sem {sm.roman}</span>
        </button>
      ))}
    </div>
  );

  const renderGrid = (list: SubjectItem[], showSemTag = false, overrideDegree?: DegreeKey) => (
    <div className="subjects-grid">
      {list.map((sub, idx) => (
        <SubjectCard
          key={sub.id}
          subject={sub}
          index={idx}
          showSemTag={showSemTag}
          onOpen={() => openSubject(sub, overrideDegree)}
        />
      ))}
    </div>
  );

  return (
    <div className={`app-shell ${selectedSubject ? 'in-workspace' : ''}`}>
      {/* ===== Desktop Frosted Sidebar ===== */}
      <aside className="app-sidebar" aria-label="Primary navigation">
        <button type="button" className="side-brand" onClick={goHome}>
          <ResenceLogo size={30} />
          <span>
            <span className="brand-title-compact">Resence Study</span>
            <span className="brand-sub">CCSU NEP · {degree.toUpperCase()}</span>
          </span>
        </button>

        {!profile && degreeSwitch}

        <nav className="side-nav">
          {navItems.map((item) => {
            const NavIcon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`side-nav-item ${item.active ? 'active' : ''}`}
                aria-current={item.active ? 'page' : undefined}
                onClick={item.onClick}
              >
                <NavIcon size={16} />
                <span>{item.label}</span>
                {item.badge && <span className="side-nav-badge">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="side-section-label">Semester</div>
        {!profile ? (
          <div className="side-sem-grid" role="tablist" aria-label="Semesters">
            {activeSemesters.map((sm) => (
              <button
                key={sm.sem}
                type="button"
                role="tab"
                aria-selected={selectedSem === sm.sem && isHome}
                className={`side-sem-btn ${selectedSem === sm.sem ? 'active' : ''}`}
                onClick={() => {
                  setQuery('');
                  navigate({ sem: sm.sem, subjectId: null, view: 'home' });
                }}
              >
                Sem {sm.roman}
              </button>
            ))}
          </div>
        ) : (
          <button type="button" className="side-sem-locked" onClick={() => setEditingProfile(true)}>
            <strong>Sem {semMeta.roman}</strong>
            <span>From your profile · Change</span>
          </button>
        )}

        <div className="side-bottom">
          <SidebarProgressCard stats={studyStats} />
          <div className="side-utility-row">
            {themeButton}
            {installEvent && (
              <button
                type="button"
                className="icon-btn"
                onClick={async () => {
                  await installEvent.prompt();
                  setInstallEvent(null);
                }}
                title="Install Resence Study App"
                aria-label="Install app"
              >
                <Download size={15} />
              </button>
            )}
            {profileChip}
            {user && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => signOutUser()}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ===== Main Canvas ===== */}
      <div className="app-main">
        <header className="app-topbar">
          <button type="button" className="topbar-brand" onClick={goHome}>
            <ResenceLogo size={26} />
            <span className="brand-title-compact">Resence Study</span>
          </button>

          <div className="topbar-search">
            <Search size={15} className="search-icon" />
            <input
              type="search"
              className="search-input"
              placeholder={
                profile
                  ? `Search your ${degree.toUpperCase()} Sem ${semMeta.roman} subjects or topics…`
                  : `Search ${degree.toUpperCase()} subjects, DBMS, BCA3002T, topics…`
              }
              aria-label="Search subjects"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchFocused && !query.trim() && recentSearches.length > 0 && (
              <div className="recent-search-popover" role="region" aria-label="Recent searches">
                <div className="recent-search-head">
                  <span>Recent Searches</span>
                  <button
                    type="button"
                    className="text-link-btn"
                    style={{ fontSize: '0.72rem' }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      const prev = [...recentSearches];
                      clearRecentSearches();
                      setRecentSearches([]);
                      showToast({
                        title: 'Recent searches cleared',
                        tone: 'info',
                        action: {
                          label: 'Undo',
                          onClick: () => {
                            setRecentSearches(restoreRecentSearches(prev));
                          },
                        },
                      });
                    }}
                  >
                    Clear
                  </button>
                </div>
                <div className="recent-search-chips">
                  {recentSearches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="pill-btn"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSearchChange(item);
                      }}
                    >
                      <Clock size={11} /> {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="topbar-actions">
            {isOffline && (
              <button
                type="button"
                className="rs-offline-pill"
                onClick={() => {
                  setAboutTab('privacy');
                  goView('about');
                }}
                title="You are offline — tap to view saved offline PDFs"
              >
                <WifiOff size={13} /> Offline
              </button>
            )}
            <span className="desktop-only">{resumePill}</span>
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label="Search subjects"
              title="Search subjects"
            >
              {searchOpen ? <X size={15} /> : <Search size={15} />}
            </button>
            <UpdatesPopover
              degree={degree}
              onOpenPapers={() => goView('pyqs')}
              onOpenExamPattern={openExamPatternGuide}
            />
            <span className="mobile-only">{themeButton}</span>
            <span className="mobile-only">{profileChip}</span>
            {user && (
              <button
                type="button"
                className="icon-btn mobile-only"
                onClick={() => void signOutUser()}
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </header>

        {searchOpen && (
          <div className="mobile-search-drawer mobile-only">
            <div className="search-wrap" style={{ width: '100%' }}>
              <Search size={15} className="search-icon" />
              <input
                type="search"
                autoFocus
                className="search-input"
                placeholder={`Search DBMS, OS, BCA3002T, SQL…`}
                aria-label="Search subjects"
                value={query}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
            {!query.trim() && recentSearches.length > 0 && (
              <div className="recent-search-chips" style={{ marginTop: '8px' }}>
                {recentSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="pill-btn"
                    onClick={() => onSearchChange(item)}
                  >
                    <Clock size={11} /> {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <main className="app-content">
          <ChunkErrorBoundary
            resetKey={`${activeView}:${selectedSubjectId ?? ''}:${degree}:${selectedSem}`}
            onGoHome={goHome}
          >
            <Suspense
              fallback={selectedSubject ? <WorkspaceSkeleton /> : <HubSkeleton />}
            >
              {activeView === 'aptitude' && !selectedSubject ? (
              <AptitudeHub onBack={goHome} />
            ) : activeView === 'pyqs' && !selectedSubject ? (
              <PyqHub
                initialDegree={degree}
                initialSemester={selectedSem}
                lockedProfile={Boolean(profile)}
                specialization={effectiveSpec}
                honoursTrack={honoursTrack}
                onEditProfile={profile ? () => setEditingProfile(true) : undefined}
                onBack={() => {
                  const p = window.location.pathname;
                  const backDeg: DegreeKey = p.startsWith('/bba/') ? 'bba' : p.startsWith('/bca/') ? 'bca' : degree;
                  setQuery('');
                  setSearchOpen(false);
                  navigate({ degree: backDeg, subjectId: null, view: 'home' });
                }}
              />
            ) : activeView === 'flashcards' && !selectedSubject ? (
              <FlashcardsHub
                defaultDegree={degree}
                defaultSemester={selectedSem}
                lockedProfile={Boolean(profile)}
                specialization={effectiveSpec}
                honoursTrack={honoursTrack}
                onEditProfile={profile ? () => setEditingProfile(true) : undefined}
                onBack={goHome}
                onOpenSubject={(sid) => {
                  const sub =
                    BCA_SUBJECTS.find((x) => x.id === sid) ??
                    BBA_SUBJECTS.find((x) => x.id === sid);
                  if (sub) openSubject(sub);
                }}
              />
            ) : activeView === 'about' && !selectedSubject ? (
              <AboutHub initialTab={aboutTab} onBack={goHome} />
            ) : selectedSubject ? (
              <SubjectWorkspace
                subject={selectedSubject}
                semesterRoman={
                  activeSemesters.find((x) => x.sem === selectedSubject.semester)?.roman ??
                  String(selectedSubject.semester)
                }
                activeTab={activeTab}
                onTabChange={(tab) => navigate({ tab })}
                onOpenExamPattern={openExamPatternGuide}
                onBack={() =>
                  navigate({
                    degree,
                    sem: selectedSubject.semester,
                    subjectId: null,
                    view: 'home',
                  })
                }
              />
            ) : query.trim() ? (
              <section className="app-fade">
                <div className="subjects-hero-bar">
                  <h2 className="subjects-heading">
                    {query.trim() !== deferredQuery.trim()
                      ? `Searching ${degree.toUpperCase()}…`
                      : `${degree.toUpperCase()} Results (${searchResults.length})`}
                  </h2>
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() => {
                      setQuery('');
                      setSearchOpen(false);
                    }}
                  >
                    Clear
                  </button>
                </div>
                {query.trim() !== deferredQuery.trim() ? (
                  <SubjectGridSkeleton count={3} />
                ) : searchResults.length === 0 ? (
                  <div style={{ display: 'grid', gap: '16px' }}>
                    <EmptyState
                      icon={Search}
                      title={
                        profile
                          ? `No Sem ${semMeta.roman} subjects matched “${query}”`
                          : `No ${degree.toUpperCase()} subjects matched “${query}”`
                      }
                      description={
                        profile
                          ? `Showing results from your ${degree.toUpperCase()} Semester ${semMeta.roman} courses. Change semester in Profile to search another semester.`
                          : 'Try subject acronyms like DBMS, OS, SE, CN, IKS, or compact codes like BCA3002T.'
                      }
                      actionLabel="Clear search"
                      onAction={() => {
                        setQuery('');
                        setSearchOpen(false);
                      }}
                    >
                      <div className="recent-search-chips" style={{ justifyContent: 'center', marginTop: '10px' }}>
                        {searchSuggestionChips.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            className="pill-btn"
                            onClick={() => onSearchChange(suggestion)}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </EmptyState>
                    {otherDegreeMatches.length > 0 && (
                      <div>
                        <h3 className="subjects-heading" style={{ fontSize: '1rem', marginBottom: '10px' }}>
                          Matches in {otherDegree.toUpperCase()} ({otherDegreeMatches.length})
                        </h3>
                        {renderGrid(otherDegreeMatches, true, otherDegree)}
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {renderGrid(paginatedSearchResults, true)}
                    {searchResults.length > paginatedSearchResults.length && (
                      <div className="rs-pagination-bar">
                        <span className="rs-pagination-meta">
                          Showing {paginatedSearchResults.length} of {searchResults.length} subjects
                        </span>
                        <button
                          type="button"
                          className="pill-btn active"
                          onClick={() => setSearchPageLimit((prev) => prev + SEARCH_PAGE_SIZE)}
                        >
                          Load more
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>
            ) : (
            <div className="app-fade home-view">
              {/* Mobile / Tablet compact controls */}
              <div className="mobile-home-controls mobile-only">
                {!profile && degreeSwitch}
                {!profile && semRail}
                {resumePill}
              </div>

              <section className="subjects-hero-bar">
                <div className="hero-greeting-row">
                  {activeAvatarId && (
                    <button
                      type="button"
                      onClick={() => (user ? setEditingProfile(true) : setAvatarModalOpen(true))}
                      title="Change avatar"
                      aria-label="Change student avatar"
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                    >
                      <StudentAvatar avatarId={activeAvatarId} name={firstName} size={46} />
                    </button>
                  )}
                  <div>
                    <p className="hero-greeting">
                      {greeting}, {firstName}
                    </p>
                    <h2 className="subjects-heading">
                      {degree.toUpperCase()} · Semester {semMeta.roman} · {semesterSubjects.length}{' '}
                      {semesterSubjects.length === 1 ? 'Course' : 'Courses'}
                    </h2>
                    {profile && <p className="hero-sub">{profileSummary}</p>}
                  </div>
                </div>

                <div className="format-filter" role="group" aria-label="Filter by exam format">
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'theory-75', label: 'Theory' },
                      { key: 'objective-mcq', label: 'Objective MCQ' },
                      { key: 'saved', label: 'Saved' },
                    ] as { key: FormatFilter; label: string }[]
                  )
                    .filter((f) => f.key === 'all' || formatCounts[f.key] > 0)
                    .map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        className={`pill-btn ${effectiveFilter === f.key ? 'active' : ''}`}
                        aria-pressed={effectiveFilter === f.key}
                        onClick={() => setFormatFilter(f.key)}
                      >
                        {f.key === 'saved' && <Bookmark size={12} />}
                        {f.label} <span className="pill-count">{formatCounts[f.key]}</span>
                      </button>
                    ))}
                </div>
              </section>

              {!profile && (semMeta.hasSpecializations || semMeta.hasHonoursTrack) && (
                <section className="controls-panel">
                  {semMeta.hasHonoursTrack && (
                    <div className="control-row">
                      <span className="control-title">4th Year Track</span>
                      <div className="pill-group">
                        {(['honours', 'honours-research'] as HonoursTrackKey[]).map((track) => (
                          <button
                            key={track}
                            type="button"
                            className={`pill-btn ${honoursTrack === track ? 'active' : ''}`}
                            onClick={() => navigate({ track })}
                          >
                            {HONOURS_TRACK_LABELS[track]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {degree === 'bca' && semMeta.hasSpecializations && semMeta.availableSpecs && (
                    <div className="control-row">
                      <span className="control-title">Specialization</span>
                      <div className="pill-group">
                        {semMeta.availableSpecs.map((spec) => (
                          <button
                            key={spec}
                            type="button"
                            className={`pill-btn ${effectiveSpec === spec ? 'active' : ''}`}
                            onClick={() => navigate({ spec })}
                          >
                            {BCA_SPEC_LABELS[spec]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {degree === 'bba' && semMeta.hasSpecializations && (
                    <div className="control-row">
                      <span className="control-title">BBA Streams (Sem V–VIII)</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        Finance · Marketing · HR · Analytics · IB · SCM
                      </span>
                    </div>
                  )}
                </section>
              )}

              {renderGrid(filteredMain)}

              {filteredOr.length > 0 && (
                <div className="or-block">
                  <div className="or-header">
                    <div>
                      <span className="or-tag">OR / Elective</span>
                      <span style={{ marginLeft: '10px', fontSize: '0.86rem', fontWeight: 600 }}>
                        {filteredOr[0].orGroupLabel}
                      </span>
                    </div>
                  </div>
                  {renderGrid(filteredOr)}
                </div>
              )}

              {filteredMain.length === 0 && filteredOr.length === 0 && (
                <EmptyState
                  icon={effectiveFilter === 'saved' ? Bookmark : BookOpen}
                  title={
                    effectiveFilter === 'saved'
                      ? `No saved subjects in Semester ${semMeta.roman}`
                      : `No subjects in this filter for Semester ${semMeta.roman}`
                  }
                  description={
                    effectiveFilter === 'saved'
                      ? 'Open any subject and tap the bookmark icon to keep quick access here.'
                      : 'Switch back to All to browse every course in this semester.'
                  }
                  actionLabel="Show all courses"
                  onAction={() => setFormatFilter('all')}
                />
              )}
            </div>
          )}
            </Suspense>
          </ChunkErrorBoundary>
        </main>

        <footer className="site-footer">
          <span>Resence Study — Notes, Model Papers &amp; Exam Guide</span>
          <div className="footer-links">
            <button type="button" className="text-link-btn" onClick={() => goView('pyqs')}>
              Model Papers
            </button>
            <button type="button" className="text-link-btn" onClick={() => { setAboutTab('overview'); goView('about'); }}>
              About &amp; NEP Guide
            </button>
            <button type="button" className="text-link-btn" onClick={() => { setAboutTab('privacy'); goView('about'); }}>
              Privacy &amp; Data
            </button>
            <a className="resence-sign" href="https://www.resence.in" target="_blank" rel="noopener noreferrer">by <img src="/resence.png" width="92" height="33" alt="Resence"/></a>
          </div>
        </footer>
      </div>

      {/* ===== Mobile / Tablet Frosted Bottom Dock (hidden inside a subject, which has its own tab dock) ===== */}
      {!selectedSubject && (
        <nav className="mobile-bottom-dock" aria-label="Primary navigation">
          {navItems
            .filter((n) => n.key !== 'flashcards')
            .map((item) => {
              const DockIcon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`dock-item ${item.active ? 'active' : ''}`}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={item.onClick}
                >
                  <DockIcon size={18} />
                  <span>
                    {item.key === 'home'
                      ? 'Subjects'
                      : item.key === 'pyqs'
                      ? 'Papers'
                      : item.key === 'about'
                      ? 'About'
                      : item.label}
                  </span>
                </button>
              );
            })}
        </nav>
      )}

      {/* Guest / Quick Avatar Picker Modal */}
      {avatarModalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAvatarModalOpen(false);
          }}
        >
          <div
            className="modal-card"
            style={{ maxWidth: '520px' }}
            role="dialog"
            aria-modal="true"
            aria-label="Choose your student avatar"
          >
            <div className="modal-header">
              <div>
                <strong style={{ fontSize: '1rem' }}>Customize Your Avatar</strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  Saved on this device · Sign in anytime to sync across devices
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setAvatarModalOpen(false)}
                aria-label="Close avatar picker"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '16px', display: 'grid', gap: '14px' }}>
              <AvatarPicker
                value={localAvatarId}
                displayName={firstName}
                onChange={(nextId) => {
                  setLocalAvatarId(nextId);
                  saveLocalAvatarId(nextId);
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="download-syllabus-btn"
                  onClick={() => setAvatarModalOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SubjectCard({
  subject,
  index,
  showSemTag = false,
  onOpen,
}: {
  subject: SubjectItem;
  index: number;
  showSemTag?: boolean;
  onOpen: () => void;
}) {
  const visual = getSubjectVisual(subject);
  const Icon = visual.icon;
  const format: ExamFormat = getExamFormat(subject);
  const isObjective = format === 'objective-mcq';
  const mcqCount = isObjective ? getObjectiveMcqCount(subject.id) : 0;
  const hasNotesPdf = (subject.noteDocs?.length ?? 0) > 0;
  const paperCount = subject.modelPaperDocs?.length ?? 0;
  const hasVideo = hasSubjectVideos(subject.id) || subject.videos.length > 0;
  const hasFlashcards = hasSubjectFlashcards(subject.id);
  const formatLabel = isObjective
    ? 'Objective MCQ'
    : format === 'practical-project'
    ? 'Practical / Viva'
    : 'Theory';

  return (
    <button
      type="button"
      className="subject-card card-stagger"
      style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
      onMouseEnter={preloadSubjectWorkspace}
      onFocus={preloadSubjectWorkspace}
      onClick={onOpen}
    >
      <div>
        <div className="subject-top">
          <div className="subject-id-group">
            <span className="library-folder" aria-hidden="true">
              <Icon size={15} />
            </span>
            <span className="code-badge">{subject.code}</span>
          </div>
          <span className="type-badge">{subject.courseType}</span>
        </div>

        <h3 className="subject-title">{subject.title}</h3>
        <div className="subject-meta">
          {showSemTag ? `Sem ${subject.semester} · ` : ''}
          {formatLabel} · {subject.credits} Cr
          {subject.practicalCode ? ` · Practical: ${subject.practicalCode}` : ''}
        </div>
      </div>

      <div className="subject-foot">
        <div className="resource-chips">
          {isObjective ? (
            <>
              {mcqCount > 0 && (
                <span className="rchip highlight">
                  <CheckSquare size={12} /> {mcqCount}Q MCQ
                </span>
              )}
              <span className="rchip">
                <BookOpen size={12} /> Quick Notes
              </span>
              {paperCount > 0 && (
                <span className="rchip">
                  <FileText size={12} /> {paperCount} {paperCount === 1 ? 'Paper' : 'Papers'}
                </span>
              )}
            </>
          ) : (
            <>
              <span className="rchip">
                <BookOpen size={12} /> {hasNotesPdf ? 'Notes' : 'Summary'}
              </span>
              {paperCount > 0 && (
                <span className="rchip">
                  <FileText size={12} /> {paperCount} {paperCount === 1 ? 'Paper' : 'Papers'}
                </span>
              )}
              <span className="rchip">
                <PlayCircle size={12} /> {hasVideo ? 'Video' : 'Lectures'}
              </span>
              {hasFlashcards && (
                <span className="rchip highlight">
                  <Layers size={12} /> Cards
                </span>
              )}
            </>
          )}
        </div>
        <ArrowRight size={14} className="subject-arrow" />
      </div>
    </button>
  );
}

export default App;
