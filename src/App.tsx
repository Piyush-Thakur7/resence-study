import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckSquare,
  Download,
  FileArchive,
  FileText,
  Info,
  Layers,
  LogOut,
  Moon,
  PlayCircle,
  Search,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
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
import { SEM1_FLASHCARDS } from './data/sem1Flashcards';
import { SEM1_MOCKS } from './data/sem1Mocks';
import { SubjectWorkspace, type TabKey } from './components/SubjectWorkspace';
import { AptitudeHub } from './components/AptitudeHub';
import { PyqHub } from './components/PyqHub';
import { AboutHub } from './components/AboutHub';
import {
  QuickAccessStrip,
  RecentAndAnnouncements,
  WelcomeHero,
  formatTrackLine,
} from './components/DashboardWidgets';
import { LoginGate, ProfileSetup } from './components/AuthOnboarding';
import { ResenceLogo } from './components/ResenceLogo';
import { applyTheme, getInitialTheme, type ThemeMode } from './lib/theme';
import {
  getRecentSubjects,
  getStudyStats,
  recordRecentSubject,
} from './lib/studyProgress';
import { getSubjectVisual } from './lib/subjectVisuals';
import {
  getUserProfile,
  isFirebaseConfigured,
  signOutUser,
  subscribeToAuth,
  type DegreeKey,
  type UserProfile,
} from './lib/firebase';

export type AppView = 'home' | 'aptitude' | 'pyqs' | 'about';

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

const VALID_TABS: TabKey[] = ['videos', 'notes', 'papers', 'guide', 'flashcards', 'mock', 'mcq'];
const VALID_SPECS: SpecializationKey[] = ['group-a', 'group-b', 'group-c'];
const VALID_TRACKS: HonoursTrackKey[] = ['honours', 'honours-research'];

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
  if (rawView === 'aptitude' || rawView === 'pyqs' || rawView === 'about') {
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
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [guestMode, setGuestMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  const initial = useMemo(() => parseRouteFromLocation(), []);
  const [degree, setDegree] = useState<DegreeKey>(initial.degree);
  const [selectedSem, setSelectedSem] = useState<number>(initial.sem);
  const [selectedSpec, setSelectedSpec] = useState<SpecializationKey>(initial.spec);
  const [honoursTrack, setHonoursTrack] = useState<HonoursTrackKey>(initial.track);
  const [activeView, setActiveView] = useState<AppView>(initial.view);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(initial.subjectId);
  const [activeTab, setActiveTab] = useState<TabKey>(initial.tab);
  const [query, setQuery] = useState('');
  const [progressTick, setProgressTick] = useState(0);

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

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = subscribeToAuth(async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        setGuestMode(false);
        setProfileLoading(true);
        try {
          const p = await getUserProfile(u.uid);
          setProfile(p);
          if (p) {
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
            if (!loc.subjectId) {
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
        } finally {
          setProfileLoading(false);
        }
      } else {
        setProfile(null);
      }
    });
    return unsub;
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

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return activeSubjectsList.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.courseType.toLowerCase().includes(q)
    );
  }, [query, activeSubjectsList]);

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

  const openFirstFlashcards = useCallback(() => {
    setQuery('');
    setSearchOpen(false);
    navigate({
      degree: 'bca',
      sem: 1,
      subjectId: 'bca-1001t',
      tab: 'flashcards',
      view: 'home',
    });
  }, [navigate]);

  if (!authReady || profileLoading) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>Loading Resence Study…</p>
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return <LoginGate onGuestContinue={() => setGuestMode(true)} />;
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
  const trackLine = formatTrackLine(Boolean(profile), degree, semMeta.roman, profileSummary);

  return (
    <div>
      <header className="site-header">
        <div className="container">
          <div className="pwa-header-row">
            <div
              className="brand-lockup"
              onClick={() => {
                setQuery('');
                setSearchOpen(false);
                navigate({ subjectId: null, view: 'home' });
              }}
            >
              <ResenceLogo size={30} />
              <div>
                <h1 className="brand-title-compact">Resence Study</h1>
                <p className="brand-sub desktop-only-sub">
                  CCSU NEP · {degree.toUpperCase()} · {selectedSem <= 2 ? '2026–27 Session' : '2025–26 Batch'}
                </p>
              </div>
            </div>

            <div className="header-actions">
              {!profile && (
                <div className="degree-switch" role="group" aria-label="Select Degree">
                  <button
                    type="button"
                    className={`degree-tab ${degree === 'bca' ? 'active' : ''}`}
                    onClick={() => {
                      setQuery('');
                      navigate({ degree: 'bca', subjectId: null, view: 'home' });
                    }}
                  >
                    BCA
                  </button>
                  <button
                    type="button"
                    className={`degree-tab ${degree === 'bba' ? 'active' : ''}`}
                    onClick={() => {
                      setQuery('');
                      navigate({ degree: 'bba', subjectId: null, view: 'home' });
                    }}
                  >
                    BBA
                  </button>
                </div>
              )}

              <button
                type="button"
                className={`pill-btn nav-pill ${activeView === 'pyqs' && !selectedSubject ? 'active' : ''}`}
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                  navigate({
                    view: activeView === 'pyqs' && !selectedSubject ? 'home' : 'pyqs',
                    subjectId: null,
                  });
                }}
                title="Previous Year & Model Question Papers"
              >
                <FileArchive size={14} /> <span className="nav-pill-label">PYQs</span>
              </button>

              <button
                type="button"
                className={`pill-btn nav-pill ${activeView === 'aptitude' && !selectedSubject ? 'active' : ''}`}
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                  navigate({
                    view: activeView === 'aptitude' && !selectedSubject ? 'home' : 'aptitude',
                    subjectId: null,
                  });
                }}
                title="Aptitude & Logical Reasoning"
              >
                <Brain size={14} /> <span className="nav-pill-label">Aptitude</span>
              </button>

              <button
                type="button"
                className={`pill-btn nav-pill ${activeView === 'about' && !selectedSubject ? 'active' : ''}`}
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                  navigate({
                    view: activeView === 'about' && !selectedSubject ? 'home' : 'about',
                    subjectId: null,
                  });
                }}
                title="About Resence Study & NEP 4-Year Guide"
              >
                <Info size={14} /> <span className="nav-pill-label">About</span>
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setSearchOpen((o) => !o)}
                aria-label="Search subjects"
                title="Search subjects"
              >
                {searchOpen ? <X size={15} /> : <Search size={15} />}
              </button>

              {installEvent && (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={async () => {
                    await installEvent.prompt();
                    setInstallEvent(null);
                  }}
                  title="Install Resence Study App"
                >
                  <Download size={15} />
                </button>
              )}

              {user ? (
                <>
                  <button
                    type="button"
                    className="profile-chip"
                    onClick={() => setEditingProfile(true)}
                  >
                    <UserIcon size={14} /> {firstName}
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => signOutUser()}
                    aria-label="Sign out"
                    title="Sign out"
                  >
                    <LogOut size={14} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="profile-chip"
                  onClick={() => setGuestMode(false)}
                >
                  <UserIcon size={14} /> Sign In
                </button>
              )}
            </div>
          </div>

          {searchOpen && (
            <div className="mobile-search-drawer">
              <div className="search-wrap" style={{ width: '100%' }}>
                <Search size={15} className="search-icon" />
                <input
                  type="search"
                  autoFocus
                  className="search-input"
                  placeholder={`Search ${degree.toUpperCase()} subject or code…`}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (selectedSubjectId || activeView !== 'home') {
                      navigate({ subjectId: null, view: 'home' }, true);
                    }
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        {activeView === 'aptitude' && !selectedSubject ? (
          <AptitudeHub onBack={() => navigate({ view: 'home' })} />
        ) : activeView === 'pyqs' && !selectedSubject ? (
          <PyqHub
            initialDegree={degree}
            initialSemester={selectedSem}
            onBack={() => navigate({ view: 'home' })}
          />
        ) : activeView === 'about' && !selectedSubject ? (
          <AboutHub onBack={() => navigate({ view: 'home' })} />
        ) : selectedSubject ? (
          <SubjectWorkspace
            subject={selectedSubject}
            semesterRoman={
              activeSemesters.find((s) => s.sem === selectedSubject.semester)?.roman ??
              String(selectedSubject.semester)
            }
            activeTab={activeTab}
            onTabChange={(tab) => navigate({ tab })}
            onBack={() =>
              navigate({
                degree: profile ? profile.degree : degree,
                sem: profile ? profile.semester : selectedSubject.semester,
                subjectId: null,
                view: 'home',
              })
            }
          />
        ) : query.trim() ? (
          <section className="sem-section app-fade">
            <div className="subjects-header">
              <h2 className="subjects-heading">
                {degree.toUpperCase()} Results ({searchResults.length})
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
            {searchResults.length === 0 ? (
              <div className="panel-card">
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                  No subjects matched “{query}”.
                </p>
              </div>
            ) : (
              <div className="subjects-grid">
                {searchResults.map((sub, idx) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    index={idx}
                    showSemTag
                    onOpen={() => {
                      setQuery('');
                      setSearchOpen(false);
                      navigate({
                        degree,
                        sem: sub.semester,
                        subjectId: sub.id,
                        tab: 'videos',
                        view: 'home',
                      });
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="app-fade">
            {/* Welcome Hero + Real Study Progress */}
            <WelcomeHero
              greeting={greeting}
              firstName={firstName}
              trackLine={trackLine}
              stats={studyStats}
              onOpenPyqs={() => navigate({ view: 'pyqs', subjectId: null })}
              onOpenFlashcards={openFirstFlashcards}
            />

            {/* Quick-Access Colourful Cards */}
            <QuickAccessStrip
              onOpenPyqs={() => navigate({ view: 'pyqs', subjectId: null })}
              onOpenAptitude={() => navigate({ view: 'aptitude', subjectId: null })}
              onOpenFlashcards={openFirstFlashcards}
              onOpenAbout={() => navigate({ view: 'about', subjectId: null })}
            />

            {/* Recently Accessed & Updates */}
            <RecentAndAnnouncements
              recents={recentSubjects}
              onOpenRecent={(item) =>
                navigate({
                  degree: item.degree,
                  sem: item.sem,
                  subjectId: item.id,
                  tab: 'videos',
                  view: 'home',
                })
              }
              onOpenPyqs={() => navigate({ view: 'pyqs', subjectId: null })}
              onOpenAbout={() => navigate({ view: 'about', subjectId: null })}
            />

            {/* Horizontal Semester Rail (Guest / No Saved Profile only) */}
            {!profile && (
              <section className="sem-section">
                <div className="sem-rail" role="tablist" aria-label="Semesters">
                  {activeSemesters.map((s) => (
                    <button
                      key={s.sem}
                      type="button"
                      role="tab"
                      aria-selected={selectedSem === s.sem}
                      className={`sem-rail-pill ${selectedSem === s.sem ? 'active' : ''}`}
                      onClick={() => {
                        setQuery('');
                        navigate({ sem: s.sem, subjectId: null, view: 'home' });
                      }}
                    >
                      <span className="sem-rail-title">Sem {s.roman}</span>
                      <span className="sem-rail-meta">{s.totalCredits} Credits</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Specialization & Honours Track Controls (Guest / No Saved Profile only) */}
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

            {/* Main Subjects (Circled exitMilestone badge cleanly removed per Tanya feedback) */}
            <section style={{ marginTop: '6px' }}>
              <div className="subjects-header">
                <h2 className="subjects-heading">
                  {degree.toUpperCase()} Sem {semMeta.roman} Subjects
                </h2>
                <span className="subjects-count-copy">
                  {semesterSubjects.length} {semesterSubjects.length === 1 ? 'Course' : 'Courses'}
                </span>
              </div>

              <div className="subjects-grid">
                {mainSubjects.map((sub, idx) => (
                  <SubjectCard
                    key={sub.id}
                    subject={sub}
                    index={idx}
                    onOpen={() => {
                      setQuery('');
                      navigate({
                        degree,
                        sem: sub.semester,
                        subjectId: sub.id,
                        tab: 'videos',
                        view: 'home',
                      });
                    }}
                  />
                ))}
              </div>

              {/* OR / Elective Choices */}
              {orSubjects.length > 0 && (
                <div className="or-block">
                  <div className="or-header">
                    <div>
                      <span className="or-tag">OR / Elective</span>
                      <span style={{ marginLeft: '10px', fontSize: '0.86rem', fontWeight: 600 }}>
                        {orSubjects[0].orGroupLabel}
                      </span>
                    </div>
                  </div>
                  <div className="subjects-grid" style={{ marginBottom: 0 }}>
                    {orSubjects.map((sub, idx) => (
                      <SubjectCard
                        key={sub.id}
                        subject={sub}
                        index={idx}
                        onOpen={() => {
                          setQuery('');
                          navigate({
                            degree,
                            sem: sub.semester,
                            subjectId: sub.id,
                            tab: 'videos',
                            view: 'home',
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="container site-footer">
        <span>Resence Study — Notes, Model Papers &amp; Exam Guide</span>
        <div className="footer-links">
          <button
            type="button"
            className="text-link-btn"
            onClick={() => navigate({ view: 'pyqs', subjectId: null })}
          >
            PYQ Archive
          </button>
          <button
            type="button"
            className="text-link-btn"
            onClick={() => navigate({ view: 'about', subjectId: null })}
          >
            About &amp; NEP Guide
          </button>
          <span>© 2026 Resence</span>
        </div>
      </footer>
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
  const hasNotesPdf = (subject.noteDocs?.length ?? 0) > 0;
  const hasModelPapers = (subject.modelPaperDocs?.length ?? 0) > 0;
  const hasVideo = subject.videos.length > 0;
  const hasFlashcards = Boolean(SEM1_FLASHCARDS[subject.id]?.length);
  const hasMock = Boolean(SEM1_MOCKS[subject.id]?.length);

  return (
    <button
      type="button"
      className={`subject-card accent-${visual.accent} card-stagger`}
      style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
      onClick={onOpen}
    >
      <div>
        <div className="subject-top">
          <div className="subject-id-group">
            <span className="subject-icon-pill" aria-hidden="true">
              <Icon size={15} />
            </span>
            <span className="code-badge">{subject.code}</span>
          </div>
          <span className="type-badge">
            {showSemTag ? `Sem ${subject.semester} · ` : ''}
            {subject.courseType} · {subject.credits} Cr
          </span>
        </div>

        <h3 className="subject-title">{subject.title}</h3>
        <div className="subject-meta">
          {subject.practicalCode
            ? `Practical: ${subject.practicalCode}`
            : `${visual.categoryLabel} · Theory`}
        </div>
      </div>

      <div className="subject-foot">
        <div className="resource-chips">
          <span className="rchip">
            <PlayCircle size={12} /> {hasVideo ? 'Video' : 'Lectures'}
          </span>
          <span className="rchip">
            <BookOpen size={12} /> {hasNotesPdf ? 'Notes' : 'Summary'}
          </span>
          {hasModelPapers && (
            <span className="rchip">
              <FileText size={12} /> {subject.modelPaperDocs!.length}{' '}
              {subject.modelPaperDocs!.length === 1 ? 'Paper' : 'Papers'}
            </span>
          )}
          {hasFlashcards && (
            <span className="rchip highlight">
              <Layers size={12} /> Cards
            </span>
          )}
          {hasMock && (
            <span className="rchip highlight">
              <CheckSquare size={12} /> Mock
            </span>
          )}
        </div>
        <ArrowRight size={14} className="subject-arrow" />
      </div>
    </button>
  );
}

export default App;
